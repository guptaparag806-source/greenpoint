import { NGO } from '../types';

export const initialNGOs: NGO[] = [
  {
    id: 'ngo-1',
    name: 'Clean Ganga & River Action Trust',
    logo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=200&q=80',
    verified: true,
    mission: 'Removing non-biodegradable single-use plastics and festival debris from sacred riverbanks and metropolitan lakes.',
    goalGP: 100000,
    raisedGP: 45250,
    impactSummary: '45.2% funded • Removed 18,200 KG of plastic from riverbanks this quarter.',
    category: 'River Cleanliness (Swachh Jal)',
    donorCount: 412,
    recentDonations: [
      { userName: 'Aarav Sharma (You)', amount: 250, time: '2 hours ago' },
      { userName: 'Priya Patel', amount: 500, time: '3 hours ago' },
      { userName: 'Rajesh Kumar', amount: 100, time: '5 hours ago' },
      { userName: 'Ananya Iyer', amount: 1000, time: '1 day ago' },
    ]
  },
  {
    id: 'ngo-2',
    name: 'Green India Reforestation Mission',
    logo: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=200&q=80',
    verified: true,
    mission: 'Planting indigenous Miyawaki micro-forests across Indian urban heat islands to restore biodiversity.',
    goalGP: 80000,
    raisedGP: 62400,
    impactSummary: '78.0% funded • 3,200 native Neem, Peepal & Banyan saplings planted.',
    category: 'Urban Miyawaki Forests',
    donorCount: 680,
    recentDonations: [
      { userName: 'Vikramaditya', amount: 300, time: '1 hour ago' },
      { userName: 'Sneha Reddy', amount: 250, time: '4 hours ago' },
    ]
  },
  {
    id: 'ngo-3',
    name: 'Swachh Vidyalaya Coalition',
    logo: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=200&q=80',
    verified: true,
    mission: 'Equipping government public schools with smart composting stations and environmental science curricula.',
    goalGP: 50000,
    raisedGP: 38900,
    impactSummary: '77.8% funded • 45 government schools transitioned to zero food waste.',
    category: 'Youth Education',
    donorCount: 310,
    recentDonations: [
      { userName: 'Aditi Deshmukh', amount: 150, time: '6 hours ago' },
      { userName: 'Rohan Verma', amount: 500, time: '12 hours ago' },
    ]
  },
  {
    id: 'ngo-4',
    name: 'Coastal Kerala Marine Patrol',
    logo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80',
    verified: true,
    mission: 'Deploying autonomous floating trash skimmers to collect ocean-bound plastics along the Arabian coastline.',
    goalGP: 120000,
    raisedGP: 89300,
    impactSummary: '74.4% funded • Operating 6 solar marine skimmers across Kochi & Kovalam.',
    category: 'Marine Robotics',
    donorCount: 920,
    recentDonations: [
      { userName: 'Kiran Menon', amount: 1000, time: '30 mins ago' },
      { userName: 'Pooja Hegde', amount: 250, time: '3 hours ago' },
    ]
  },
  {
    id: 'ngo-5',
    name: 'Gramin Waste-to-Energy Hubs',
    logo: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22510?auto=format&fit=crop&w=200&q=80',
    verified: true,
    mission: 'Transforming rural agricultural and food waste into organic bio-fertilizer and clean cooking biogas.',
    goalGP: 40000,
    raisedGP: 29500,
    impactSummary: '73.7% funded • Diverted 62 tons of biomass from open crop burning.',
    category: 'Rural Biogas & Farming',
    donorCount: 245,
    recentDonations: [
      { userName: 'Sanjay Dutt', amount: 100, time: '8 hours ago' },
      { userName: 'Deepika Rao', amount: 200, time: '1 day ago' },
    ]
  }
];
