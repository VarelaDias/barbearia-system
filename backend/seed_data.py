"""
Script para popular o banco de dados com dados iniciais para teste.
Execute com: python seed_data.py
"""
import os
import sys
import django
import random

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
django.setup()

from api.models import Barbeiro, Servico, Cliente, Agendamento
from datetime import datetime, timedelta
from django.utils import timezone

print("=" * 50)
print("Iniciando seed de dados...")
print("=" * 50)

# Criar barbeiros
barbeiros_data = [
    {'nome': 'Carlos Silva', 'telefone': '(11) 99999-1111', 'email': 'carlos@barbearia.com', 'especialidade': 'Corte Masculino'},
    {'nome': 'Joao Santos', 'telefone': '(11) 99999-2222', 'email': 'joao@barbearia.com', 'especialidade': 'Barba'},
    {'nome': 'Pedro Oliveira', 'telefone': '(11) 99999-3333', 'email': 'pedro@barbearia.com', 'especialidade': 'Corte e Barba'},
]

for data in barbeiros_data:
    Barbeiro.objects.get_or_create(email=data['email'], defaults=data)

print(f"Barbeiros criados: {Barbeiro.objects.count()}")

# Criar servicos
servicos_data = [
    {'nome': 'Corte Masculino', 'descricao': 'Corte tradicional masculino', 'preco': 35.00, 'duracao_minutos': 30},
    {'nome': 'Barba', 'descricao': 'Aparar e modelar barba', 'preco': 25.00, 'duracao_minutos': 20},
    {'nome': 'Corte + Barba', 'descricao': 'Combo corte e barba', 'preco': 55.00, 'duracao_minutos': 50},
    {'nome': 'Pigmentacao', 'descricao': 'Pigmentacao de barba ou cabelo', 'preco': 45.00, 'duracao_minutos': 40},
    {'nome': 'Hidratacao', 'descricao': 'Tratamento de hidratacao capilar', 'preco': 30.00, 'duracao_minutos': 25},
    {'nome': 'Sobrancelha', 'descricao': 'Design de sobrancelha', 'preco': 15.00, 'duracao_minutos': 15},
]

for data in servicos_data:
    Servico.objects.get_or_create(nome=data['nome'], defaults=data)

print(f"Servicos criados: {Servico.objects.count()}")

# Criar clientes
clientes_data = [
    {'nome': 'Lucas Pereira', 'telefone': '(11) 98888-1111', 'email': 'lucas@email.com'},
    {'nome': 'Marcos Souza', 'telefone': '(11) 98888-2222', 'email': 'marcos@email.com'},
    {'nome': 'Rafael Costa', 'telefone': '(11) 98888-3333', 'email': 'rafael@email.com'},
    {'nome': 'Andre Lima', 'telefone': '(11) 98888-4444', 'email': 'andre@email.com'},
    {'nome': 'Bruno Ferreira', 'telefone': '(11) 98888-5555', 'email': 'bruno@email.com'},
    {'nome': 'Felipe Santos', 'telefone': '(11) 98888-6666', 'email': 'felipe@email.com'},
    {'nome': 'Gabriel Rocha', 'telefone': '(11) 98888-7777', 'email': 'gabriel@email.com'},
    {'nome': 'Henrique Alves', 'telefone': '(11) 98888-8888', 'email': 'henrique@email.com'},
]

for data in clientes_data:
    Cliente.objects.get_or_create(email=data['email'], defaults=data)

print(f"Clientes criados: {Cliente.objects.count()}")

# Criar agendamentos
if Agendamento.objects.count() == 0:
    clientes = list(Cliente.objects.all())
    barbeiros = list(Barbeiro.objects.all())
    servicos = list(Servico.objects.all())

    now = timezone.now()
    hoje = now.replace(hour=8, minute=0, second=0, microsecond=0)

    agendamentos = []

    # Agendamentos concluidos no passado (para historico)
    for i in range(10):
        dias_atras = random.randint(1, 30)
        hora = random.randint(9, 17)
        data_hora = hoje - timedelta(days=dias_atras, hours=-hora)
        agendamentos.append({
            'cliente': random.choice(clientes),
            'barbeiro': random.choice(barbeiros),
            'servico': random.choice(servicos),
            'data_hora': data_hora,
            'status': 'concluido',
            'observacoes': ''
        })

    # Agendamentos concluidos hoje (passados)
    for i, hora in enumerate([9, 10, 11]):
        agendamentos.append({
            'cliente': clientes[i % len(clientes)],
            'barbeiro': barbeiros[i % len(barbeiros)],
            'servico': servicos[i % len(servicos)],
            'data_hora': hoje.replace(hour=hora),
            'status': 'concluido',
            'observacoes': ''
        })

    # Agendamento em andamento (proximo da hora atual)
    hora_atual = now.hour
    if 8 <= hora_atual <= 18:
        agendamentos.append({
            'cliente': clientes[3],
            'barbeiro': barbeiros[0],
            'servico': servicos[2],  # Corte + Barba (50 min)
            'data_hora': now - timedelta(minutes=10),
            'status': 'confirmado',
            'observacoes': 'Cliente VIP'
        })

    # Proximos agendamentos de hoje
    for i, hora in enumerate([14, 15, 16, 17]):
        if hora > hora_atual:
            agendamentos.append({
                'cliente': clientes[(i + 4) % len(clientes)],
                'barbeiro': barbeiros[i % len(barbeiros)],
                'servico': servicos[i % len(servicos)],
                'data_hora': hoje.replace(hour=hora),
                'status': 'confirmado' if i % 2 == 0 else 'pendente',
                'observacoes': ''
            })

    # Agendamentos futuros (proximos dias)
    for i in range(5):
        dias_frente = random.randint(1, 7)
        hora = random.randint(9, 17)
        agendamentos.append({
            'cliente': clientes[i % len(clientes)],
            'barbeiro': barbeiros[i % len(barbeiros)],
            'servico': servicos[i % len(servicos)],
            'data_hora': hoje + timedelta(days=dias_frente, hours=hora-8),
            'status': 'pendente',
            'observacoes': ''
        })

    for data in agendamentos:
        Agendamento.objects.create(**data)

    print(f"Agendamentos criados: {Agendamento.objects.count()}")
else:
    print(f"Agendamentos existentes: {Agendamento.objects.count()}")

print("=" * 50)
print("Dados iniciais criados com sucesso!")
print("=" * 50)
print(f"\nResumo:")
print(f"  - Barbeiros: {Barbeiro.objects.count()}")
print(f"  - Servicos: {Servico.objects.count()}")
print(f"  - Clientes: {Cliente.objects.count()}")
print(f"  - Agendamentos: {Agendamento.objects.count()}")
print(f"    - Concluidos: {Agendamento.objects.filter(status='concluido').count()}")
print(f"    - Pendentes: {Agendamento.objects.filter(status='pendente').count()}")
print(f"    - Confirmados: {Agendamento.objects.filter(status='confirmado').count()}")
