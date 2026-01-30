from rest_framework import serializers
from django.utils import timezone
from datetime import timedelta
from .models import Barbeiro, Servico, Cliente, Agendamento


class BarbeiroSerializer(serializers.ModelSerializer):
    """Serializer para o modelo Barbeiro com todos os campos."""

    class Meta:
        model = Barbeiro
        fields = '__all__'


class ServicoSerializer(serializers.ModelSerializer):
    """Serializer para o modelo Servico com todos os campos."""

    class Meta:
        model = Servico
        fields = '__all__'


class ClienteSerializer(serializers.ModelSerializer):
    """Serializer para o modelo Cliente com todos os campos."""

    class Meta:
        model = Cliente
        fields = '__all__'


class AgendamentoSerializer(serializers.ModelSerializer):
    """
    Serializer completo para o modelo Agendamento.
    Inclui nomes relacionados de cliente, barbeiro e servico para exibicao.
    Validacoes:
    - Nao permite agendamento em datas passadas
    - Nao permite agendamento com barbeiro ou servico inativo
    - Nao permite overbooking do barbeiro (conflito de horarios)
    """
    cliente_nome = serializers.CharField(source='cliente.nome', read_only=True)
    barbeiro_nome = serializers.CharField(source='barbeiro.nome', read_only=True)
    servico_nome = serializers.CharField(source='servico.nome', read_only=True)
    servico_preco = serializers.DecimalField(
        source='servico.preco',
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Agendamento
        fields = '__all__'

    def validate_data_hora(self, value):
        """Valida que a data/hora do agendamento nao esta no passado."""
        if value < timezone.now():
            raise serializers.ValidationError(
                "Nao e permitido agendar em datas/horarios passados."
            )
        return value

    def validate_barbeiro(self, value):
        """Valida que o barbeiro esta ativo."""
        if not value.ativo:
            raise serializers.ValidationError(
                "O barbeiro selecionado esta inativo e nao pode receber agendamentos."
            )
        return value

    def validate_servico(self, value):
        """Valida que o servico esta ativo."""
        if not value.ativo:
            raise serializers.ValidationError(
                "O servico selecionado esta inativo e nao pode ser agendado."
            )
        return value

    def validate(self, attrs):
        """
        Validacao de conflito de horarios (overbooking).
        Verifica se o barbeiro ja tem agendamento no mesmo horario.
        """
        barbeiro = attrs.get('barbeiro')
        data_hora = attrs.get('data_hora')
        servico = attrs.get('servico')

        # Se estamos atualizando, pegar valores existentes se nao fornecidos
        if self.instance:
            barbeiro = barbeiro or self.instance.barbeiro
            data_hora = data_hora or self.instance.data_hora
            servico = servico or self.instance.servico

        if barbeiro and data_hora and servico:
            duracao = servico.duracao_minutos
            hora_inicio_novo = data_hora
            hora_fim_novo = data_hora + timedelta(minutes=duracao)

            # Buscar agendamentos do barbeiro que nao estao cancelados
            agendamentos_existentes = Agendamento.objects.filter(
                barbeiro=barbeiro,
                status__in=['pendente', 'confirmado']
            ).exclude(
                pk=self.instance.pk if self.instance else None
            ).select_related('servico')

            for agendamento in agendamentos_existentes:
                hora_inicio_existente = agendamento.data_hora
                hora_fim_existente = hora_inicio_existente + timedelta(
                    minutes=agendamento.servico.duracao_minutos
                )

                # Verificar sobreposicao de horarios
                if (hora_inicio_novo < hora_fim_existente and
                    hora_fim_novo > hora_inicio_existente):
                    raise serializers.ValidationError({
                        'data_hora': (
                            f"Conflito de horario: o barbeiro {barbeiro.nome} ja tem "
                            f"agendamento das {hora_inicio_existente.strftime('%H:%M')} "
                            f"as {hora_fim_existente.strftime('%H:%M')}."
                        )
                    })

        return attrs


class AgendamentoAgendaSerializer(serializers.ModelSerializer):
    """
    Serializer otimizado para a view de agenda.
    Inclui campos adicionais para exibicao na agenda diaria.
    """
    cliente_nome = serializers.CharField(source='cliente.nome', read_only=True)
    barbeiro_nome = serializers.CharField(source='barbeiro.nome', read_only=True)
    servico_nome = serializers.CharField(source='servico.nome', read_only=True)
    servico_preco = serializers.DecimalField(
        source='servico.preco',
        max_digits=10,
        decimal_places=2,
        read_only=True
    )
    duracao_minutos = serializers.IntegerField(
        source='servico.duracao_minutos',
        read_only=True
    )

    class Meta:
        model = Agendamento
        fields = [
            'id',
            'cliente',
            'cliente_nome',
            'barbeiro',
            'barbeiro_nome',
            'servico',
            'servico_nome',
            'servico_preco',
            'duracao_minutos',
            'data_hora',
            'status',
            'observacoes'
        ]


class ClienteHistoricoSerializer(serializers.Serializer):
    """
    Serializer para o historico do cliente.
    Usado para retornar dados agregados do cliente com seus atendimentos.
    """
    cliente = ClienteSerializer()
    total_atendimentos = serializers.IntegerField()
    valor_total = serializers.DecimalField(max_digits=10, decimal_places=2)
    historico = AgendamentoAgendaSerializer(many=True)
