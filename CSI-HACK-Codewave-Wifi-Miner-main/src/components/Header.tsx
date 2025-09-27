import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Wifi, 
  User, 
  LogOut, 
  Settings, 
  Coins,
  LayoutDashboard,
  Gift
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getUserRoleColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-success text-success-foreground';
      case 'admin':
        return 'bg-destructive text-destructive-foreground';
      default:
        return 'bg-primary text-primary-foreground';
    }
  };

  const getUserRoleLabel = (role: string) => {
    switch (role) {
      case 'owner':
        return 'WiFi Owner';
      case 'admin':
        return 'Administrator';
      default:
        return 'User';
    }
  };

  if (!user) {
    return null; // Don't show header on login page
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 transition-smooth hover:opacity-80">
          <div className="gradient-primary w-8 h-8 rounded-lg flex items-center justify-center">
            <Wifi className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl text-gradient">WiFi Miner</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link 
            to="/dashboard" 
            className={`text-sm font-medium transition-smooth hover:text-primary ${
              isActive('/dashboard') ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 inline mr-2" />
            Dashboard
          </Link>
          
          <Link 
            to="/rewards" 
            className={`text-sm font-medium transition-smooth hover:text-primary ${
              isActive('/rewards') ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <Gift className="w-4 h-4 inline mr-2" />
            Rewards
          </Link>

          {user.role === 'owner' && (
            <Link 
              to="/owner-dashboard" 
              className={`text-sm font-medium transition-smooth hover:text-success ${
                isActive('/owner-dashboard') ? 'text-success' : 'text-muted-foreground'
              }`}
            >
              Owner Portal
            </Link>
          )}
        </nav>

        {/* User Menu */}
        <div className="flex items-center gap-4">
          {/* Credits Display */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10">
            <Coins className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold">{user.credits?.toLocaleString()}</span>
          </div>

          {/* User Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="gradient-primary text-white font-semibold">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-2">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                  <Badge className={`w-fit text-xs ${getUserRoleColor(user.role)}`}>
                    {getUserRoleLabel(user.role)}
                  </Badge>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => navigate('/rewards')}>
                <Gift className="mr-2 h-4 w-4" />
                <span>Rewards</span>
              </DropdownMenuItem>

              {user.role === 'owner' && (
                <DropdownMenuItem onClick={() => navigate('/owner-dashboard')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Owner Portal</span>
                </DropdownMenuItem>
              )}
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;