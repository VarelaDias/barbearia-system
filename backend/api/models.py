from django.db import models


class Barbeiro(models.Model):
    nome = models.CharField(max_length=100, db_index=True)
    telefone = models.CharField(max_length=20)
    email = models.EmailField(unique=True)
    especialidade = models.CharField(max_length=100, blank=True)
    foto = models.URLField(blank=True)
    ativo = models.BooleanField(default=True, db_index=True)
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'barbeiros'
        ordering = ['nome']

    def __str__(self):
        return self.nome


class Servico(models.Model):
    nome = models.CharField(max_length=100, db_index=True)
    descricao = models.TextField(blank=True)
    preco = models.DecimalField(max_digits=10, decimal_places=2)
    duracao_minutos = models.IntegerField(default=30)
    ativo = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = 'servicos'
        ordering = ['nome']

    def __str__(self):
        return f"{self.nome} - R$ {self.preco}"


class Cliente(models.Model):
    nome = models.CharField(max_length=100, db_index=True)
    telefone = models.CharField(max_length=20)
    email = models.EmailField(unique=True)
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'clientes'
        ordering = ['nome']

    def __str__(self):
        return self.nome


class Agendamento(models.Model):
    STATUS_CHOICES = [
        ('pendente', 'Pendente'),
        ('confirmado', 'Confirmado'),
        ('concluido', 'Concluido'),
        ('cancelado', 'Cancelado'),
    ]

    cliente = models.ForeignKey(Cliente, on_delete=models.PROTECT, related_name='agendamentos')
    barbeiro = models.ForeignKey(Barbeiro, on_delete=models.PROTECT, related_name='agendamentos')
    servico = models.ForeignKey(Servico, on_delete=models.PROTECT, related_name='agendamentos')
    data_hora = models.DateTimeField(db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pendente', db_index=True)
    observacoes = models.TextField(blank=True)
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'agendamentos'
        ordering = ['-data_hora']
        # Indices compostos para as queries mais comuns
        indexes = [
            # Dashboard: filtro por data + status (receita do mes, agendamentos concluidos)
            models.Index(fields=['data_hora', 'status'], name='idx_agend_data_status'),
            # Historico cliente: filtro por cliente + status
            models.Index(fields=['cliente', 'status'], name='idx_agend_cliente_status'),
            # Agenda por barbeiro: filtro por barbeiro + data
            models.Index(fields=['barbeiro', 'data_hora'], name='idx_agend_barbeiro_data'),
            # Proximos agendamentos: status + data_hora (para ordenacao)
            models.Index(fields=['status', 'data_hora'], name='idx_agend_status_data'),
        ]

    def __str__(self):
        return f"{self.cliente.nome} - {self.servico.nome} - {self.data_hora}"
