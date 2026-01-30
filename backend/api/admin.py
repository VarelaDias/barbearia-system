from django.contrib import admin
from .models import Barbeiro, Servico, Cliente, Agendamento


@admin.register(Barbeiro)
class BarbeiroAdmin(admin.ModelAdmin):
    list_display = ('nome', 'telefone', 'email', 'especialidade', 'ativo', 'criado_em')
    list_filter = ('ativo', 'especialidade')
    search_fields = ('nome', 'email', 'telefone')
    ordering = ('nome',)


@admin.register(Servico)
class ServicoAdmin(admin.ModelAdmin):
    list_display = ('nome', 'preco', 'duracao_minutos', 'ativo')
    list_filter = ('ativo',)
    search_fields = ('nome', 'descricao')
    ordering = ('nome',)


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ('nome', 'telefone', 'email', 'criado_em')
    search_fields = ('nome', 'email', 'telefone')
    ordering = ('nome',)


@admin.register(Agendamento)
class AgendamentoAdmin(admin.ModelAdmin):
    list_display = ('cliente', 'barbeiro', 'servico', 'data_hora', 'status', 'criado_em')
    list_filter = ('status', 'barbeiro', 'servico', 'data_hora')
    search_fields = ('cliente__nome', 'barbeiro__nome', 'servico__nome')
    date_hierarchy = 'data_hora'
    ordering = ('-data_hora',)
    raw_id_fields = ('cliente', 'barbeiro', 'servico')
