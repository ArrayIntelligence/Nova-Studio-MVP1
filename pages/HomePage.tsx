import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { ThemeContext } from '../contexts/ThemeContext';

const AnimatedBackground: React.FC = () => {
    const context = useContext(ThemeContext);
    if (!context) return null;
    const { theme } = context;

    return (
        <div className="absolute inset-0 -z-10 h-full w-full overflow-hidden">
          <div className={`absolute -z-20 h-full w-full ${theme.colors.bg}`}></div>
          <div className={`
            absolute bottom-0 left-[-20%] right-0 top-[-10%] h-[500px] w-[500px] rounded-full
            bg-[radial-gradient(circle_farthest-side,rgba(255,0,182,.15),rgba(255,255,255,0))]
            animate-[spin_20s_linear_infinite]
            `}>
          </div>
          <div className={`
            absolute bottom-0 right-[-20%] top-[-10%] h-[500px] w-[500px] rounded-full
            bg-[radial-gradient(circle_farthest-side,rgba(255,0,182,.15),rgba(255,255,255,0))]
            animate-[spin_25s_linear_infinite]
            `}>
          </div>
      </div>
    );
};

const CheckIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);


const HomePage: React.FC = () => {
  const context = useContext(ThemeContext);
  if (!context) return null;
  const { theme } = context;

  const tiers = [
    {
      name: 'Spark',
      price: 'Free',
      description: 'Perfect for individuals and casual users to explore the core features.',
      features: [
        '5 Trend Reports / month',
        '10 minutes of AI Discussion',
        '3 Brainstorms / month',
      ],
      cta: 'Get Started',
      link: '/dashboard',
      highlight: false,
    },
    {
      name: 'Ignite',
      price: '$15/month',
      description: 'For professionals and power users who need unlimited creative power.',
      features: [
        'Unlimited Reports',
        'Unlimited Discussions',
        'Unlimited Brainstorms',
        'Access to premium models',
        'Advanced export options',
      ],
      cta: 'Upgrade to Pro',
      link: '/dashboard',
      highlight: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For businesses and educational institutions that need advanced controls.',
      features: [
        'All Pro features, plus:',
        'Team Management',
        'Shared Workspaces',
        'Single Sign-On (SSO)',
        'Dedicated Support',
      ],
      cta: 'Contact Us',
      link: 'mailto:sales@novastudio.ai',
      highlight: false,
    },
  ];

  return (
    <div className={`relative flex flex-col min-h-screen font-sans ${theme.colors.text}`}>
      <AnimatedBackground />
      <Header />
      <main className="flex-grow">
        <section className="flex items-center justify-center text-center py-20 lg:py-32 px-4">
          <div className="max-w-4xl">
            <h2 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
              Welcome to <span className={theme.colors.accent}>Nova Studio</span>
            </h2>
            <p className="text-2xl md:text-3xl font-semibold mb-6 bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
              Find & Do anything you want!
            </p>
            <p className={`max-w-2xl mx-auto text-lg md:text-xl ${theme.colors.mutedText} mb-8`}>
              A dynamic and versatile productivity suite powered by Gemini. Unlock your potential with AI-driven tools for trend analysis, brainstorming, and real-time collaboration.
            </p>
            <Link
              to="/dashboard"
              className={`inline-block px-8 py-4 text-lg font-bold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-purple-500/40 ${theme.colors.primary} ${theme.colors.primaryText} focus:outline-none focus:ring-4 focus:ring-purple-500/50`}
            >
              Get Started
            </Link>
          </div>
        </section>

        <section className="py-16 sm:py-20 px-4">
            <div className="container mx-auto">
                <h3 className="text-3xl md:text-4xl font-extrabold text-center mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
                    Choose Your Plan
                </h3>
                <p className={`text-center max-w-2xl mx-auto ${theme.colors.mutedText} mb-12`}>
                    Start for free and scale as you grow. Nova Studio has a plan for every need.
                </p>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {tiers.map((tier) => (
                        <div key={tier.name} className={`relative flex flex-col p-8 rounded-2xl border transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-1 ${tier.highlight ? `border-2 border-purple-500` : theme.colors.border} ${theme.colors.cardBg}`}>
                             {tier.highlight && (
                                <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
                                    <span className={`px-4 py-1 text-xs font-semibold tracking-wider uppercase rounded-full ${theme.colors.primary} ${theme.colors.primaryText}`}>
                                        Most Popular
                                    </span>
                                </div>
                            )}
                            <h4 className={`text-2xl font-bold ${theme.colors.text}`}>{tier.name}</h4>
                            <p className={`mt-4 ${theme.colors.mutedText}`}>{tier.description}</p>
                            <div className="mt-6">
                                <span className="text-4xl font-extrabold">{tier.price}</span>
                                {tier.price !== 'Free' && tier.price !== 'Custom' && <span className={`${theme.colors.mutedText} text-sm`}> / month</span>}
                            </div>
                            <ul className="mt-8 space-y-4 flex-grow">
                                {tier.features.map((feature, index) => (
                                    <li key={index} className="flex items-start">
                                        <CheckIcon className={`w-5 h-5 mr-3 flex-shrink-0 ${theme.colors.accent}`} />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            <Link
                                to={tier.link}
                                className={`block w-full text-center mt-10 px-6 py-3 text-base font-semibold rounded-lg transition-colors ${tier.highlight ? `${theme.colors.primary} ${theme.colors.primaryText}` : `bg-black/20 border ${theme.colors.border} hover:bg-white/10`} `}
                            >
                               {tier.cta}
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>

      </main>
      <footer className="p-4 text-center">
        <p className={theme.colors.mutedText}>© 2025 Nova Studio. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default HomePage;