# Generated manually for database optimization

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    """
    Migration para adicionar indices de otimizacao do banco de dados.

    Indices adicionados:

    1. Indices simples (db_index=True):
       - Barbeiro.nome: usado em ordenacao e busca
       - Barbeiro.ativo: filtro frequente por status ativo
       - Servico.nome: usado em ordenacao
       - Servico.ativo: filtro frequente por status ativo
       - Cliente.nome: busca por nome (icontains)
       - Agendamento.data_hora: filtros por data muito frequentes
       - Agendamento.status: filtros por status muito frequentes

    2. Indices compostos (Meta.indexes):
       - idx_agend_data_status: Dashboard (data + status)
       - idx_agend_cliente_status: Historico cliente
       - idx_agend_barbeiro_data: Agenda por barbeiro
       - idx_agend_status_data: Proximos agendamentos

    3. Alteracao de on_delete:
       - ForeignKeys alteradas de CASCADE para PROTECT
       - Impede exclusao acidental de dados referenciados

    Impacto esperado:
    - Dashboard: reducao de 4 queries para 2
    - Agenda: reducao de 3 queries para 2
    - Historico: otimizacao de agregacoes
    - Listagens: melhoria em filtros e ordenacao
    """

    dependencies = [
        ('api', '0001_initial'),
    ]

    operations = [
        # Alteracao de on_delete para PROTECT (protege dados historicos)
        migrations.AlterField(
            model_name='agendamento',
            name='cliente',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.PROTECT,
                related_name='agendamentos',
                to='api.cliente',
            ),
        ),
        migrations.AlterField(
            model_name='agendamento',
            name='barbeiro',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.PROTECT,
                related_name='agendamentos',
                to='api.barbeiro',
            ),
        ),
        migrations.AlterField(
            model_name='agendamento',
            name='servico',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.PROTECT,
                related_name='agendamentos',
                to='api.servico',
            ),
        ),

        # Indices simples para Barbeiro
        migrations.AlterField(
            model_name='barbeiro',
            name='nome',
            field=models.CharField(db_index=True, max_length=100),
        ),
        migrations.AlterField(
            model_name='barbeiro',
            name='ativo',
            field=models.BooleanField(db_index=True, default=True),
        ),

        # Indices simples para Servico
        migrations.AlterField(
            model_name='servico',
            name='nome',
            field=models.CharField(db_index=True, max_length=100),
        ),
        migrations.AlterField(
            model_name='servico',
            name='ativo',
            field=models.BooleanField(db_index=True, default=True),
        ),

        # Indice simples para Cliente
        migrations.AlterField(
            model_name='cliente',
            name='nome',
            field=models.CharField(db_index=True, max_length=100),
        ),

        # Indices simples para Agendamento
        migrations.AlterField(
            model_name='agendamento',
            name='data_hora',
            field=models.DateTimeField(db_index=True),
        ),
        migrations.AlterField(
            model_name='agendamento',
            name='status',
            field=models.CharField(
                choices=[
                    ('pendente', 'Pendente'),
                    ('confirmado', 'Confirmado'),
                    ('concluido', 'Concluido'),
                    ('cancelado', 'Cancelado'),
                ],
                db_index=True,
                default='pendente',
                max_length=20,
            ),
        ),

        # Indices compostos para Agendamento
        migrations.AddIndex(
            model_name='agendamento',
            index=models.Index(
                fields=['data_hora', 'status'],
                name='idx_agend_data_status',
            ),
        ),
        migrations.AddIndex(
            model_name='agendamento',
            index=models.Index(
                fields=['cliente', 'status'],
                name='idx_agend_cliente_status',
            ),
        ),
        migrations.AddIndex(
            model_name='agendamento',
            index=models.Index(
                fields=['barbeiro', 'data_hora'],
                name='idx_agend_barbeiro_data',
            ),
        ),
        migrations.AddIndex(
            model_name='agendamento',
            index=models.Index(
                fields=['status', 'data_hora'],
                name='idx_agend_status_data',
            ),
        ),
    ]
