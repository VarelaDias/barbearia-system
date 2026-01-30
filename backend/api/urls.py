from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BarbeiroViewSet, ServicoViewSet, ClienteViewSet, AgendamentoViewSet

router = DefaultRouter()
router.register(r'barbeiros', BarbeiroViewSet)
router.register(r'servicos', ServicoViewSet)
router.register(r'clientes', ClienteViewSet)
router.register(r'agendamentos', AgendamentoViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
