import { useState } from 'react';
import { Avatar, Dropdown, Grid, Drawer, Button, Badge, Select, Tooltip } from 'antd';
import {
  DashboardOutlined, TeamOutlined, BookOutlined, ApartmentOutlined,
  CheckSquareOutlined, ProfileOutlined, LogoutOutlined, UserOutlined, MenuOutlined,
  BellOutlined, DownOutlined, CalendarOutlined, AimOutlined, QuestionCircleOutlined,
  UsergroupAddOutlined, SettingOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAnnee } from '../context/AnneeContext.jsx';
import { ROLES, roleLabel } from '../utils/roles.js';
import Logo from '../components/Logo.jsx';

const { useBreakpoint } = Grid;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { annees, anneeId, setAnnee } = useAnnee();
  const navigate = useNavigate();
  const location = useLocation();
  const screens = useBreakpoint();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === ROLES.ADMIN;

  const groups = [
    {
      titre: 'Général',
      items: [
        { key: '/admin', icon: <DashboardOutlined />, label: 'Tableau de bord' },
        { key: '/admin/manuel', icon: <QuestionCircleOutlined />, label: "Manuel d'utilisation" },
      ],
    },
    ...(isAdmin
      ? [{
          titre: 'Référentiels',
          items: [
            { key: '/admin/enseignants', icon: <TeamOutlined />, label: 'Enseignants' },
            { key: '/admin/matieres', icon: <BookOutlined />, label: 'Matières' },
            { key: '/admin/classes', icon: <ApartmentOutlined />, label: 'Classes' },
            { key: '/admin/criteres', icon: <CheckSquareOutlined />, label: 'Critères' },
            { key: '/admin/annees', icon: <CalendarOutlined />, label: 'Années académiques' },
          ],
        }]
      : []),
    {
      titre: 'Évaluation',
      items: [
        { key: '/admin/campagnes', icon: <ProfileOutlined />, label: 'Campagnes' },
        { key: '/admin/analytics', icon: <AimOutlined />, label: 'Analytics & décisions' },
      ],
    },
    ...(isAdmin
      ? [{
          titre: 'Administration',
          items: [
            { key: '/admin/utilisateurs', icon: <UsergroupAddOutlined />, label: 'Utilisateurs' },
          ],
        }]
      : []),
  ];

  const isActive = (key) =>
    location.pathname === key || (key !== '/admin' && location.pathname.startsWith(key));

  const go = (key) => {
    navigate(key);
    setMobileOpen(false);
  };

  const userMenu = {
    items: [
      { key: 'role', label: roleLabel(user?.role), disabled: true },
      { type: 'divider' },
      { key: 'profil', icon: <SettingOutlined />, label: 'Mon profil' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Déconnexion', danger: true },
    ],
    onClick: async ({ key }) => {
      if (key === 'profil') navigate('/admin/profil');
      if (key === 'logout') {
        await logout();
        navigate('/login');
      }
    },
  };

  const Sidebar = (
    <div className="flex h-full flex-col bg-surface">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6">
        <span className="rounded-xl bg-white p-1">
          <Logo height={34} rounded={false} />
        </span>
        <div className="leading-tight">
          <div className="font-display text-base font-extrabold text-content">EPCCI</div>
          <div className="text-2xs text-faint">Évaluation</div>
        </div>
      </div>
      <div className="mx-6 border-b border-line" />

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((g) => (
          <div key={g.titre}>
            <div className="mb-1.5 px-3 kicker">{g.titre}</div>
            <div className="space-y-0.5">
              {g.items.map((it) => {
                const active = isActive(it.key);
                return (
                  <button
                    key={it.key}
                    type="button"
                    onClick={() => go(it.key)}
                    className={[
                      // reset explicite : preflight Tailwind desactive -> on neutralise la bordure/fond natifs
                      'group relative flex w-full cursor-pointer appearance-none items-center gap-3 border-0 bg-transparent px-3 py-2.5 text-left text-sm outline-none transition-all duration-200',
                      'rounded-xl',
                      active
                        ? 'font-semibold text-white'
                        : 'font-medium text-muted hover:bg-white/[0.06] hover:text-content',
                    ].join(' ')}
                  >
                    {active && (
                      <span className="absolute inset-0 -z-0 rounded-xl bg-brand-gradient shadow-glow" />
                    )}
                    <span className={`relative z-10 text-[17px] ${active ? 'text-white' : 'text-faint group-hover:text-content'}`}>
                      {it.icon}
                    </span>
                    <span className="relative z-10">{it.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Encart bas — vers le manuel */}
      <button
        type="button"
        onClick={() => go('/admin/manuel')}
        className="m-4 block cursor-pointer appearance-none overflow-hidden rounded-4xl border-0 bg-brand-gradient p-4 text-left text-white transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div className="text-sm font-bold">Besoin d'aide ?</div>
        <div className="mt-1 text-2xs leading-snug text-white/80">
          Consultez le manuel utilisateur de la plateforme.
        </div>
        <div className="mt-3 flex h-1 overflow-hidden rounded-full">
          <span className="flex-1 bg-ci-orange" />
          <span className="flex-1 bg-white/60" />
          <span className="flex-1 bg-ci-green" />
        </div>
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas bg-mesh">
      {/* Sidebar desktop — sticky (dans le flux, pas de recouvrement possible) */}
      <aside className="sticky top-0 z-20 hidden h-screen w-64 shrink-0 border-r border-line bg-surface lg:block">
        {Sidebar}
      </aside>

      {/* Drawer mobile */}
      <Drawer
        placement="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        width={272}
        styles={{ body: { padding: 0 } }}
        closable={false}
      >
        {Sidebar}
      </Drawer>

      {/* Contenu */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Navbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-canvas/85 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {!screens.lg && (
              <Button
                type="text" shape="circle" icon={<MenuOutlined />}
                onClick={() => setMobileOpen(true)}
                className="!bg-surface !shadow-pill"
              />
            )}
            <div className="hidden min-w-0 sm:block">
              <div className="text-2xs font-medium text-faint">Espace d'administration</div>
              <div className="truncate font-display text-lg font-bold text-content">
                Bonjour, {user?.prenoms} 👋
              </div>
            </div>
          </div>

          {/* Cluster d'actions */}
          <div className="flex items-center gap-1">
            {/* Selecteur d'annee academique — pilote toute l'application */}
            <Tooltip title="Année académique">
              <div className="flex items-center rounded-full bg-surface-2 pr-1">
                <Select
                  value={anneeId || undefined}
                  onChange={setAnnee}
                  variant="borderless"
                  suffixIcon={<CalendarOutlined className="text-brand-400" />}
                  popupMatchSelectWidth={false}
                  placeholder="Année"
                  className="min-w-[130px] font-semibold"
                  options={annees.map((a) => ({
                    value: a._id,
                    label: (
                      <span className="flex items-center gap-2">
                        {a.libelle}
                        {a.active && <span className="rounded-full bg-ci-green/20 px-1.5 text-[10px] font-bold text-ci-green">active</span>}
                      </span>
                    ),
                  }))}
                />
              </div>
            </Tooltip>
            <Badge dot color="#8a1c30" offset={[-4, 4]}>
              <Button type="text" shape="circle" icon={<BellOutlined />} className="!text-muted hover:!bg-surface-2" />
            </Badge>
            <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
              <div className="flex cursor-pointer items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2 transition-colors hover:bg-surface-2">
                <Avatar size={36} icon={<UserOutlined />} className="!bg-brand-gradient" />
                {screens.lg && (
                  <div className="leading-tight">
                    <div className="text-[13px] font-semibold text-content">{user?.prenoms} {user?.nom}</div>
                    <div className="text-2xs text-faint">{roleLabel(user?.role)}</div>
                  </div>
                )}
                <DownOutlined className="hidden text-[10px] text-faint lg:block" />
              </div>
            </Dropdown>
          </div>
        </header>

        <main className="flex-1 px-4 pb-10 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
