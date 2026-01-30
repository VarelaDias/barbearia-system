# BarberPro - Sistema de Gerenciamento para Barbearias

Sistema completo para gerenciamento de barbearias, permitindo controle de agendamentos, barbeiros, serviços e clientes.

## Tecnologias

### Backend
- Python 3.10+
- Django 5.0
- Django REST Framework
- MySQL

### Frontend
- React 19
- React Router 7
- Axios

## Funcionalidades

- **Dashboard** - Visão geral com estatísticas de agendamentos, receita mensal e próximos atendimentos
- **Agenda** - Visualização diária dos agendamentos por barbeiro
- **Agendamentos** - CRUD completo com validação de conflitos de horário
- **Barbeiros** - Cadastro de profissionais com especialidades e status ativo/inativo
- **Serviços** - Gerenciamento de serviços com preço e duração
- **Clientes** - Cadastro de clientes com histórico de atendimentos

## Estrutura do Projeto

```
barbearia-system/
├── backend/
│   ├── api/
│   │   ├── models.py        # Modelos: Barbeiro, Servico, Cliente, Agendamento
│   │   ├── serializers.py   # Serializers com validações
│   │   ├── views.py         # ViewSets e endpoints
│   │   └── urls.py          # Rotas da API
│   ├── backend/
│   │   └── settings.py      # Configurações Django
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── pages/           # Páginas da aplicação
│   │   ├── hooks/           # Custom hooks
│   │   ├── contexts/        # Context API (tema)
│   │   └── services/        # Cliente API
│   └── package.json
└── README.md
```

## Instalação

### Pré-requisitos
- Python 3.10+
- Node.js 18+
- MySQL 8.0+

### Banco de Dados

Crie o banco de dados MySQL:

```sql
CREATE DATABASE barbearia_db;
```

### Backend

```bash
cd backend

# Criar ambiente virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Instalar dependências
pip install -r requirements.txt

# Aplicar migrações
python manage.py migrate

# Carregar dados de exemplo (opcional)
python seed_data.py

# Iniciar servidor
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm start
```

## Uso

- Backend: http://localhost:8000
- Frontend: http://localhost:3000

### Endpoints da API

| Endpoint | Descrição |
|----------|-----------|
| `GET /api/barbeiros/` | Lista barbeiros |
| `GET /api/servicos/` | Lista serviços |
| `GET /api/clientes/` | Lista clientes |
| `GET /api/clientes/{id}/historico/` | Histórico do cliente |
| `GET /api/agendamentos/` | Lista agendamentos |
| `GET /api/agendamentos/dashboard/` | Estatísticas |
| `GET /api/agendamentos/agenda/` | Agenda diária |

## Regras de Negócio

- Não permite agendamentos em datas passadas
- Não permite agendar com barbeiro/serviço inativo
- Detecta conflitos de horário baseado na duração do serviço

## Licença

MIT
