import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const LicensedUserLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', simNumber: '' });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.simNumber) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email: form.email.toLowerCase(), 
          password: form.simNumber 
        }),
      });
      
      const data = await response.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        toast.success('Login successful!');
        navigate('/student/leaderboard');
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="text-center">Licensed User Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="simNumber">SIM Number</Label>
              <Input
                id="simNumber"
                type="password"
                placeholder="Enter your SIM number"
                value={form.simNumber}
                onChange={(e) => setForm({...form, simNumber: e.target.value})}
                className="mt-1"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
          
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Test Credentials:</h4>
            <div className="text-xs space-y-1 text-gray-600">
              <div>Email: john.smith@example.com, SIM: SIN001</div>
              <div>Email: sarah.johnson@example.com, SIM: SIN002</div>
              <div>Email: mike.davis@example.com, SIM: SIN003</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LicensedUserLogin;