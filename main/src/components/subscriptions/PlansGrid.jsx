import React from 'react';
import { Check, X, Star, Zap, Crown } from 'lucide-react';

const plans = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Essential features for small businesses',
    price: 299,
    billing: 'per month',
    popular: false,
    features: [
      { name: 'Up to 10 Bookers', included: true },
      { name: 'Basic Analytics', included: true },
      { name: 'Email Support', included: true },
      { name: 'Mobile App Access', included: true },
      { name: 'Advanced Reports', included: false },
      { name: 'Custom Branding', included: false },
      { name: 'Priority Support', included: false },
      { name: 'API Access', included: false }
    ],
    buttonText: 'Get Started',
    buttonVariant: 'outline'
  },
  {
    id: 'pro',
    name: 'Professional',
    description: 'Advanced features for growing businesses',
    price: 799,
    billing: 'per month',
    popular: true,
    features: [
      { name: 'Up to 50 Bookers', included: true },
      { name: 'Advanced Analytics', included: true },
      { name: 'Priority Support', included: true },
      { name: 'Mobile App Access', included: true },
      { name: 'Advanced Reports', included: true },
      { name: 'Custom Branding', included: true },
      { name: 'API Access', included: false },
      { name: 'Dedicated Manager', included: false }
    ],
    buttonText: 'Start Free Trial',
    buttonVariant: 'primary'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Complete solution for large organizations',
    price: 1999,
    billing: 'per month',
    popular: false,
    features: [
      { name: 'Unlimited Bookers', included: true },
      { name: 'Advanced Analytics', included: true },
      { name: '24/7 Priority Support', included: true },
      { name: 'Mobile App Access', included: true },
      { name: 'Advanced Reports', included: true },
      { name: 'Custom Branding', included: true },
      { name: 'Full API Access', included: true },
      { name: 'Dedicated Manager', included: true }
    ],
    buttonText: 'Contact Sales',
    buttonVariant: 'outline'
  }
];

export function PlansGrid() {
  const getPlanIcon = (planId) => {
    switch (planId) {
      case 'basic': return <Zap className="w-6 h-6" />;
      case 'pro': return <Star className="w-6 h-6" />;
      case 'enterprise': return <Crown className="w-6 h-6" />;
      default: return <Zap className="w-6 h-6" />;
    }
  };

  const getPlanColor = (planId) => {
    switch (planId) {
      case 'basic': return 'border-gray-300';
      case 'pro': return 'border-purple-500 border-2';
      case 'enterprise': return 'border-yellow-500';
      default: return 'border-gray-300';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={`bg-white rounded-xl shadow-sm border ${getPlanColor(plan.id)} relative ${
            plan.popular ? 'transform scale-105' : ''
          }`}
        >
          {/* Popular Badge */}
          {plan.popular && (
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <span className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                Most Popular
              </span>
            </div>
          )}

          <div className="p-6">
            {/* Plan Header */}
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                {getPlanIcon(plan.id)}
              </div>
              <h3 className="text-xl font-bold text-gray-800">{plan.name}</h3>
              <p className="text-gray-600 text-sm mt-1">{plan.description}</p>
            </div>

            {/* Pricing */}
            <div className="text-center mb-6">
              <div className="flex items-baseline justify-center">
                <span className="text-3xl font-bold text-gray-800">₹{plan.price}</span>
                <span className="text-gray-600 ml-1">/{plan.billing}</span>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-6">
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-center">
                  {feature.included ? (
                    <Check className="w-5 h-5 text-green-500 mr-3" />
                  ) : (
                    <X className="w-5 h-5 text-gray-300 mr-3" />
                  )}
                  <span className={`text-sm ${
                    feature.included ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    {feature.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Button */}
            <button
              className={`w-full py-3 rounded-lg font-medium transition-colors ${
                plan.buttonVariant === 'primary'
                  ? 'bg-purple-600 text-white hover:bg-purple-700'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {plan.buttonText}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}