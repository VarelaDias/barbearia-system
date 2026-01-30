import React, { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { Sidebar, ErrorBoundary } from './components';
import { ToastProvider } from './components/Toast';
import Dashboard from './pages/Dashboard';
import Agenda from './pages/Agenda';
import Agendamentos from './pages/Agendamentos';
import Barbeiros from './pages/Barbeiros';
import Servicos from './pages/Servicos';
import Clientes from './pages/Clientes';
import { ThemeProvider } from './contexts/ThemeContext';

/**
 * 404 Not Found component.
 */
function NotFound() {
  return (
    <div className="main-content" style={{ textAlign: 'center', padding: '60px 20px' }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '20px', color: 'var(--gold-primary)' }}>404</h1>
      <h2 style={{ marginBottom: '20px' }}>Pagina nao encontrada</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
        A pagina que voce esta procurando nao existe.
      </p>
      <a href="/" className="btn btn-primary">Voltar ao Dashboard</a>
    </div>
  );
}

/**
 * Main application component.
 * Provides routing, theme, and toast notification context to all pages.
 */
function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary>
          <Router>
            <div className="app">
              {/* Skip link for accessibility */}
              <a href="#main-content" className="skip-link">
                Pular para o conteudo principal
              </a>
              <button
                className="mobile-menu-toggle"
                onClick={toggleMenu}
                aria-label={menuOpen ? 'Fechar menu de navegacao' : 'Abrir menu de navegacao'}
                aria-expanded={menuOpen}
                aria-controls="main-sidebar"
              >
                <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
              </button>
              <div
                className={`sidebar-overlay ${menuOpen ? 'active' : ''}`}
                onClick={closeMenu}
                onKeyDown={(e) => e.key === 'Escape' && closeMenu()}
                role="button"
                tabIndex={menuOpen ? 0 : -1}
                aria-label="Fechar menu"
                aria-hidden={!menuOpen}
              />
              <Sidebar isOpen={menuOpen} onLinkClick={closeMenu} />
              <main id="main-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/agenda" element={<Agenda />} />
                  <Route path="/agendamentos" element={<Agendamentos />} />
                  <Route path="/barbeiros" element={<Barbeiros />} />
                  <Route path="/servicos" element={<Servicos />} />
                  <Route path="/clientes" element={<Clientes />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
          </Router>
        </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
