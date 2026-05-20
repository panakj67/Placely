import { createFileRoute, useNavigate, Link, redirect } from '@tanstack/react-router';
import { useState } from 'react';
import { Check, X, Sparkles, Zap, Trophy } from 'lucide-react';
import paymentsApi from '@/api/paymentsApi';
import { useAuth } from '@/contexts/AuthContext';
import { AppShell } from '@/components/AppShell';
import { toast } from 'sonner';
import { requireAuthUser } from '@/lib/backendAuth';

const API_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;

const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    amount: 99,
    period: 'month',
    description: 'Perfect for beginners',
    icon: <Zap className="h-5 w-5" />,
    features: [
      { name: 'Premium Questions', included: true },
      { name: 'Detailed Solutions', included: true },
      { name: 'Ad-free Experience', included: true },
      { name: 'Mock Tests', included: false },
      { name: '24/7 Mentor Support', included: false },
    ],
  },
  {
    id: 'quarterly',
    name: 'Quarterly',
    amount: 249,
    period: '3 months',
    description: 'Best for serious candidates',
    icon: <Sparkles className="h-5 w-5" />,
    popular: true,
    features: [
      { name: 'Premium Questions', included: true },
      { name: 'Detailed Solutions', included: true },
      { name: 'Ad-free Experience', included: true },
      { name: 'Mock Tests', included: true },
      { name: '24/7 Mentor Support', included: false },
    ],
  },
  {
    id: 'annual',
    name: 'Annual',
    amount: 799,
    period: 'year',
    description: 'Maximum value & support',
    icon: <Sparkles className="h-5 w-5" />,
    features: [
      { name: 'Premium Questions', included: true },
      { name: 'Detailed Solutions', included: true },
      { name: 'Ad-free Experience', included: true },
      { name: 'Mock Tests', included: true },
      { name: '24/7 Mentor Support', included: true },
    ],
  },
];

export const Route = createFileRoute('/upgrade')({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: '/auth', search: { redirect: '/upgrade' } });
  },
  component: UpgradePage,
});

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(window.Razorpay);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

function UpgradePage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Redirect if already premium
  if (profile?.is_premium) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-2xl px-6 py-12 text-center">
          <div className="rounded-2xl border border-success/30 bg-success/10 p-8">
            <Trophy className="mx-auto h-12 w-12 text-success mb-4" />
            <h1 className="text-2xl font-bold text-foreground">Already Premium! 🎉</h1>
            <p className="mt-2 text-muted-foreground">You already have access to all premium features.</p>
            <button
              onClick={() => navigate({ to: '/' })}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  const handleUpgrade = async (plan: typeof PLANS[0]) => {
    setLoading(true);
    setSelectedPlan(plan.id);
    try {
      const amountRupees = plan.amount;
      const orderRes = await paymentsApi.createOrder(amountRupees);
      const order = orderRes.data;

      await loadRazorpayScript();

      const options = {
        key: API_KEY,
        amount: order.amount,
        currency: order.currency,
        name: 'Placely Premium',
        description: `${plan.name} Plan - ${amountRupees} INR`,
        order_id: order.orderId,
        handler: async function (resp: any) {
          try {
            const verifyRes = await paymentsApi.verifyPayment({
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            toast.success(verifyRes.data.message || 'Subscription activated');
            navigate({ to: '/' });
          } catch (err) {
            toast.error((err as any)?.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: { email: user?.email || '', name: user?.fullName || '' },
        theme: { color: '#f97316' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error('Failed to initiate payment');
    } finally {
      setLoading(false);
      setSelectedPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <Link to="/" className="mb-6 inline-flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold">Placely</span>
          </Link>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Unlock Premium Access</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ace your placement exams with premium questions, expert solutions, and 24/7 mentor support. Join thousands of successful candidates.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl border transition-all ${
                plan.popular
                  ? 'border-orange-500 bg-card shadow-lg scale-105'
                  : 'border-border bg-card hover:border-orange-300'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="inline-block px-3 py-1 bg-gradient-primary text-white text-xs font-semibold rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="p-8">
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-orange-500">{(plan as any).icon}</div>
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">₹{plan.amount}</span>
                    <span className="text-sm text-muted-foreground">per {plan.period}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleUpgrade(plan)}
                  disabled={loading && selectedPlan === plan.id}
                  className={`w-full h-11 rounded-lg font-medium transition-all mb-8 ${
                    (plan as any).popular
                      ? 'bg-gradient-primary text-primary-foreground hover:scale-105'
                      : 'bg-surface border border-input hover:bg-surface-elevated'
                  } disabled:opacity-60`}
                >
                  {loading && selectedPlan === plan.id ? 'Processing...' : 'Choose Plan'}
                </button>

                <div className="space-y-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    What's included
                  </p>
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      {feature.included ? (
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <X className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                      <span className={`text-sm ${feature.included ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-card rounded-2xl border border-border p-8 max-w-3xl mx-auto">
          <h3 className="text-lg font-semibold mb-4">Why Placely Premium?</h3>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Curated Question Bank</h4>
              <p className="text-sm text-muted-foreground">
                Handpicked questions from TCS, Infosys, Wipro, Amazon & more. Updated monthly with latest patterns.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Expert Solutions</h4>
              <p className="text-sm text-muted-foreground">
                Detailed explanations, multiple approaches, and time-optimized tricks from top candidates.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Live Mock Tests</h4>
              <p className="text-sm text-muted-foreground">
                Full-length tests with real exam patterns. Detailed analytics and progress tracking included.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Mentor Support</h4>
              <p className="text-sm text-muted-foreground">
                Connect with experienced mentors for personalized guidance and interview prep.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UpgradePage;
