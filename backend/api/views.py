from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Sum, Count, Q, DecimalField
from django.db.models.functions import Coalesce
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Barbeiro, Servico, Cliente, Agendamento
from .serializers import (
    BarbeiroSerializer,
    ServicoSerializer,
    ClienteSerializer,
    AgendamentoSerializer,
    ClienteHistoricoSerializer,
    AgendamentoAgendaSerializer
)


class AtivoFilterMixin:
    """
    Mixin para filtrar queryset pelo campo 'ativo'.
    Uso: adicione este mixin a ViewSets que possuem modelos com campo 'ativo'.
    """

    def filter_by_ativo(self, queryset):
        """
        Filtra o queryset pelo parametro 'ativo' da query string.
        Retorna todos os registros se o parametro nao for fornecido.
        """
        ativo = self.request.query_params.get('ativo')
        if ativo is not None:
            queryset = queryset.filter(ativo=ativo.lower() == 'true')
        return queryset


class BarbeiroViewSet(AtivoFilterMixin, viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de barbeiros.
    Suporta operacoes CRUD completas e filtragem por status ativo.
    """
    queryset = Barbeiro.objects.all()
    serializer_class = BarbeiroSerializer

    def get_queryset(self):
        queryset = Barbeiro.objects.all()
        return self.filter_by_ativo(queryset)


class ServicoViewSet(AtivoFilterMixin, viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de servicos.
    Suporta operacoes CRUD completas e filtragem por status ativo.
    """
    queryset = Servico.objects.all()
    serializer_class = ServicoSerializer

    def get_queryset(self):
        queryset = Servico.objects.all()
        return self.filter_by_ativo(queryset)


class ClienteViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de clientes.
    Suporta operacoes CRUD completas, busca por nome e historico de atendimentos.
    """
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer

    def get_queryset(self):
        queryset = Cliente.objects.all()
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(nome__icontains=search)
        return queryset

    @action(detail=True, methods=['get'])
    def historico(self, request, pk=None):
        """
        Retorna o historico de atendimentos de um cliente especifico.
        Inclui total de atendimentos, valor total gasto e lista de agendamentos concluidos.

        Endpoint: GET /api/clientes/{id}/historico/

        OTIMIZACAO: Usa agregacao em uma unica query para count e sum.
        Usa o indice composto idx_agend_cliente_status.
        """
        # get_object() ja levanta Http404 automaticamente se nao encontrar
        cliente = self.get_object()

        # Buscar agendamentos concluidos do cliente
        # Usa o indice composto idx_agend_cliente_status
        agendamentos_concluidos = Agendamento.objects.filter(
            cliente=cliente,
            status='concluido'
        ).select_related('servico', 'barbeiro').order_by('-data_hora')

        # Calcular totais em uma unica query de agregacao
        totais = agendamentos_concluidos.aggregate(
            total_atendimentos=Count('id'),
            valor_total=Coalesce(Sum('servico__preco'), 0, output_field=DecimalField())
        )

        # Montar dados para o serializer ClienteHistoricoSerializer
        historico_data = {
            'cliente': cliente,
            'total_atendimentos': totais['total_atendimentos'],
            'valor_total': totais['valor_total'],
            'historico': agendamentos_concluidos
        }

        # Usar ClienteHistoricoSerializer para consistencia
        serializer = ClienteHistoricoSerializer(historico_data)
        return Response(serializer.data)


class AgendamentoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de agendamentos.
    Suporta operacoes CRUD completas, filtragem por status/barbeiro/data,
    dashboard de estatisticas e agenda diaria.
    """
    queryset = Agendamento.objects.all()
    serializer_class = AgendamentoSerializer

    def get_queryset(self):
        # Sempre usar select_related para evitar N+1 queries no serializer
        queryset = Agendamento.objects.select_related(
            'cliente', 'barbeiro', 'servico'
        )

        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        barbeiro_id = self.request.query_params.get('barbeiro')
        if barbeiro_id:
            queryset = queryset.filter(barbeiro_id=barbeiro_id)

        data = self.request.query_params.get('data')
        if data:
            queryset = queryset.filter(data_hora__date=data)

        return queryset

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        """
        Retorna estatisticas para o dashboard principal.
        Inclui contagem de agendamentos hoje/semana, receita do mes e proximos agendamentos.

        Endpoint: GET /api/agendamentos/dashboard/

        OTIMIZACAO: Agregamos multiplas metricas em uma unica query usando
        agregacao condicional, reduzindo de 4 queries para 2 (stats + proximos).
        Usa os indices: idx_agend_data_status, data_hora (db_index).
        """
        hoje = timezone.now().date()
        inicio_semana = hoje - timedelta(days=hoje.weekday())
        inicio_mes = hoje.replace(day=1)
        agora = timezone.now()

        # Query agregada: calcula todas as metricas de agendamento em uma unica consulta
        # Usa os indices: idx_agend_data_status, data_hora (db_index)
        stats = Agendamento.objects.filter(
            data_hora__date__gte=inicio_mes
        ).aggregate(
            # Contagem de agendamentos hoje (qualquer status)
            agendamentos_hoje=Count(
                'id',
                filter=Q(data_hora__date=hoje)
            ),
            # Contagem de agendamentos da semana (qualquer status)
            agendamentos_semana=Count(
                'id',
                filter=Q(data_hora__date__gte=inicio_semana)
            ),
            # Receita do mes (apenas concluidos)
            receita_mes=Coalesce(
                Sum(
                    'servico__preco',
                    filter=Q(status='concluido')
                ),
                0,
                output_field=DecimalField()
            )
        )

        # Query separada para total de clientes (tabela diferente, rapida)
        total_clientes = Cliente.objects.count()

        # Proximos agendamentos com select_related
        # Usa o indice idx_agend_status_data para filtro e ordenacao
        proximos_agendamentos = Agendamento.objects.filter(
            data_hora__gte=agora,
            status__in=['pendente', 'confirmado']
        ).select_related(
            'cliente', 'barbeiro', 'servico'
        ).order_by('data_hora')[:5]

        return Response({
            'agendamentos_hoje': stats['agendamentos_hoje'],
            'agendamentos_semana': stats['agendamentos_semana'],
            'receita_mes': float(stats['receita_mes']),
            'total_clientes': total_clientes,
            'proximos_agendamentos': AgendamentoSerializer(proximos_agendamentos, many=True).data
        })

    @action(detail=False, methods=['get'])
    def agenda(self, request):
        """
        Retorna a agenda completa de um dia especifico.
        Inclui status dos barbeiros, agendamentos em andamento, proximos e concluidos.

        Endpoint: GET /api/agendamentos/agenda/?data=YYYY-MM-DD

        Query Parameters:
            data (str): Data no formato YYYY-MM-DD. Se nao fornecida, usa a data atual.

        Response:
            {
                "data": "YYYY-MM-DD",
                "hora_atual": "HH:MM",
                "barbeiros": [{"id", "nome", "ocupado": bool}],
                "em_andamento": [...],
                "proximos": [...],
                "passados": [...],
                "concluidos": int,
                "total_dia": int
            }

        OTIMIZACAO: Removida query extra para contar concluidos - agora
        contamos em memoria a partir dos dados ja carregados.
        Usa o indice idx_agend_data_status.
        """
        # Obter data do parametro ou usar hoje
        data_param = request.query_params.get('data')
        if data_param:
            try:
                data_agenda = datetime.strptime(data_param, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Formato de data invalido. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            data_agenda = timezone.now().date()

        agora = timezone.now()
        hora_atual = agora.strftime('%H:%M')

        # Buscar todos os agendamentos do dia (exceto cancelados)
        # Usa o indice idx_agend_data_status
        agendamentos_dia = Agendamento.objects.filter(
            data_hora__date=data_agenda
        ).exclude(
            status='cancelado'
        ).select_related('cliente', 'barbeiro', 'servico').order_by('data_hora')

        # Classificar agendamentos em memoria (evita multiplas queries)
        em_andamento = []
        proximos = []
        passados = []
        total_concluidos = 0  # Contador em memoria ao inves de query extra

        for agendamento in agendamentos_dia:
            # Calcular hora de fim estimada
            duracao = agendamento.servico.duracao_minutos
            hora_inicio = agendamento.data_hora
            hora_fim_estimada = hora_inicio + timedelta(minutes=duracao)

            # Serializar dados do agendamento
            agend_data = AgendamentoAgendaSerializer(agendamento).data
            agend_data['duracao'] = duracao
            agend_data['hora_fim_estimada'] = hora_fim_estimada.strftime('%H:%M')

            # Verificar se ja foi concluido
            if agendamento.status == 'concluido':
                passados.append(agend_data)
                total_concluidos += 1
            # Verificar se esta em andamento (hora atual entre inicio e fim estimado)
            elif hora_inicio <= agora < hora_fim_estimada and agendamento.status in ['pendente', 'confirmado']:
                em_andamento.append(agend_data)
            # Verificar se ja passou (considerando a data completa)
            elif agora >= hora_fim_estimada:
                passados.append(agend_data)
            # Caso contrario, e proximo
            else:
                proximos.append(agend_data)

        # Buscar barbeiros ativos usando only() para trazer apenas campos necessarios
        # Usa o indice ativo (db_index)
        barbeiros_ativos = Barbeiro.objects.filter(ativo=True).only('id', 'nome')
        barbeiros_ocupados_ids = {agend['barbeiro'] for agend in em_andamento}

        barbeiros_data = [
            {
                'id': barbeiro.id,
                'nome': barbeiro.nome,
                'ocupado': barbeiro.id in barbeiros_ocupados_ids
            }
            for barbeiro in barbeiros_ativos
        ]

        # total_dia calculado em memoria (ja iteramos sobre todos os agendamentos)
        total_dia = len(em_andamento) + len(proximos) + len(passados)

        return Response({
            'data': data_agenda.strftime('%Y-%m-%d'),
            'hora_atual': hora_atual,
            'barbeiros': barbeiros_data,
            'em_andamento': em_andamento,
            'proximos': proximos,
            'passados': passados,
            'concluidos': total_concluidos,
            'total_dia': total_dia
        })
