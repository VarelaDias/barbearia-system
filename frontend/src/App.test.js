import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

// Mock the contexts and components that require additional setup
jest.mock('./contexts/ThemeContext', () => ({
  ThemeProvider: ({ children }) => <div>{children}</div>,
  useTheme: () => ({ theme: 'dark', toggleTheme: jest.fn() }),
}));

jest.mock('./components/Toast', () => ({
  ToastProvider: ({ children }) => <div>{children}</div>,
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  }),
}));

// Mock the API calls
jest.mock('./services/api', () => ({
  agendamentosApi: {
    dashboard: jest.fn().mockResolvedValue({
      data: {
        agendamentos_hoje: 5,
        agendamentos_semana: 20,
        receita_mes: 1500,
        total_clientes: 50,
        proximos_agendamentos: [],
      },
    }),
    getAll: jest.fn().mockResolvedValue({ data: [] }),
    agenda: jest.fn().mockResolvedValue({ data: { barbeiros: [], proximos: [], em_andamento: [], passados: [] } }),
  },
  barbeirosApi: {
    getAll: jest.fn().mockResolvedValue({ data: [] }),
  },
  servicosApi: {
    getAll: jest.fn().mockResolvedValue({ data: [] }),
  },
  clientesApi: {
    getAll: jest.fn().mockResolvedValue({ data: [] }),
  },
}));

describe('App Component', () => {
  test('renders navigation sidebar with brand name', async () => {
    render(<App />);

    // Check for the brand name in sidebar
    const brandElement = await screen.findByText(/BarberPro/i);
    expect(brandElement).toBeInTheDocument();
  });

  test('renders mobile menu toggle button', () => {
    render(<App />);

    // Check for mobile menu toggle
    const menuButton = screen.getByRole('button', { name: /menu/i });
    expect(menuButton).toBeInTheDocument();
  });

  test('renders dashboard by default', async () => {
    render(<App />);

    // Dashboard should be the default route
    const dashboardTitle = await screen.findByText(/Dashboard/i);
    expect(dashboardTitle).toBeInTheDocument();
  });

  test('renders navigation links', async () => {
    render(<App />);

    // Check for navigation links
    expect(await screen.findByText(/Agenda/i)).toBeInTheDocument();
    expect(await screen.findByText(/Agendamentos/i)).toBeInTheDocument();
    expect(await screen.findByText(/Barbeiros/i)).toBeInTheDocument();
    expect(await screen.findByText(/Servicos/i)).toBeInTheDocument();
    expect(await screen.findByText(/Clientes/i)).toBeInTheDocument();
  });
});

describe('Accessibility', () => {
  test('mobile menu toggle has aria-label', () => {
    render(<App />);

    const menuButton = screen.getByRole('button', { name: /menu/i });
    expect(menuButton).toHaveAttribute('aria-label');
  });

  test('mobile menu toggle has aria-expanded attribute', () => {
    render(<App />);

    const menuButton = screen.getByRole('button', { name: /menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded');
  });
});
