import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

function Sidebar({ isOpen, onLinkClick }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className={`sidebar ${isOpen ? 'open' : ''}`}
      id="main-sidebar"
      aria-label="Menu de navegacao principal"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh'
      }}
    >
      {/* Cabecalho */}
      <div className="sidebar-header">
        <div style={{ fontSize: '2.5rem', marginBottom: '10px' }} aria-hidden="true">💈</div>
        <h1>BarberPro</h1>
        <p>Premium Management</p>
      </div>

      {/* Corpo - Menu de navegacao */}
      <nav className="sidebar-body" role="navigation" aria-label="Menu principal" style={{ flex: 1, overflowY: 'auto' }}>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''} end onClick={onLinkClick}>
              <span aria-hidden="true">📊</span>
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/agenda" className={({ isActive }) => isActive ? 'active' : ''} onClick={onLinkClick}>
              <span aria-hidden="true">🕐</span>
              <span>Agenda Tempo Real</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/agendamentos" className={({ isActive }) => isActive ? 'active' : ''} onClick={onLinkClick}>
              <span aria-hidden="true">📅</span>
              <span>Agendamentos</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/barbeiros" className={({ isActive }) => isActive ? 'active' : ''} onClick={onLinkClick}>
              <span aria-hidden="true">✂️</span>
              <span>Barbeiros</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/servicos" className={({ isActive }) => isActive ? 'active' : ''} onClick={onLinkClick}>
              <span aria-hidden="true">🪒</span>
              <span>Servicos</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/clientes" className={({ isActive }) => isActive ? 'active' : ''} onClick={onLinkClick}>
              <span aria-hidden="true">👤</span>
              <span>Clientes</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* Rodapé */}
      <div className="sidebar-footer" style={{
        textAlign: 'center',
        padding: '20px',
        borderTop: '1px solid rgba(212, 175, 55, 0.1)',
        marginTop: 'auto'
      }}>
        <button
          onClick={toggleTheme}
          className="theme-toggle-btn"
          aria-label={theme === 'dark' ? 'Mudar para tema claro. Tema atual: escuro' : 'Mudar para tema escuro. Tema atual: claro'}
          aria-pressed={theme === 'dark'}
          style={{
            background: 'rgba(212, 175, 55, 0.1)',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            borderRadius: '8px',
            padding: '10px 20px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            width: '100%',
            color: '#d4af37',
            fontSize: '0.9rem',
            transition: 'all 0.3s ease',
            marginBottom: '15px'
          }}
        >
          <span style={{ fontSize: '1.2rem' }} aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
          <span>{theme === 'dark' ? 'Tema Claro' : 'Tema Escuro'}</span>
        </button>
        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '1px' }}>
          VERSÃO 1.0
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
