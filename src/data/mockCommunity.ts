import { CommunityPost, Challenge } from '../types';

export const initialPosts: CommunityPost[] = [
  {
    id: 'post-1',
    author: {
      id: 'u-1',
      name: 'Aarav Sharma',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      level: 4,
      rankTitle: 'Eco Warrior',
    },
    title: 'Cleaned up Cubbon Park promenade with my college squad today! 🌿',
    content: 'Collected 14.5 KG of PET plastic bottles and beverage cans around Cubbon Park Metro station. Deposited them into Smart Bins GP-101 and GP-104. The optical AI verification was super instant!',
    type: 'Recycling Activity',
    location: 'Cubbon Park, Bengaluru',
    image: 'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80',
    likes: 38,
    isLiked: false,
    verifiedBadge: true,
    createdAt: '2 hours ago',
    comments: [
      {
        id: 'c-1',
        author: 'Ananya Iyer',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        content: 'Shabash Aarav! Setting a great example for our Namma Bengaluru community.',
        createdAt: '1 hour ago'
      },
      {
        id: 'c-2',
        author: 'Rajesh Kumar',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        content: 'Great +150 GP bonus right there! Keep it up!',
        createdAt: '45 mins ago'
      }
    ]
  },
  {
    id: 'post-2',
    author: {
      id: 'u-2',
      name: 'Pooja Hegde',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
      level: 5,
      rankTitle: 'Planet Guardian',
    },
    title: 'Desi Zero-Waste Kitchen Tip: Regrowing Methi & Coriander from Stems 💧🌱',
    content: 'Don’t throw away fresh coriander stems or methi roots! Place them in a small clay cup with clean water near your balcony window. Within 4 days you have fresh microgreens ready for dal tadka!',
    type: 'Environmental Tip',
    location: 'Indiranagar, Bengaluru',
    image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22510?auto=format&fit=crop&w=800&q=80',
    likes: 85,
    isLiked: true,
    verifiedBadge: true,
    createdAt: '5 hours ago',
    comments: [
      {
        id: 'c-3',
        author: 'Rohan Verma',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
        content: 'Tried this last week and my terrace garden looks so green!',
        createdAt: '3 hours ago'
      }
    ]
  },
  {
    id: 'post-3',
    author: {
      id: 'u-3',
      name: 'Vikramaditya Rao',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80',
      level: 3,
      rankTitle: 'Green Explorer',
    },
    title: 'Just redeemed the Ayurvedic Copper Bottle with my Green Points! 🚀',
    content: 'Used 500 GP saved from my weekly recycling deposits. Arrived in 100% compostable recycled paper box with zero plastic tape. Top notch quality!',
    type: 'Achievement',
    location: 'Koramangala, Bengaluru',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    likes: 46,
    isLiked: false,
    verifiedBadge: false,
    createdAt: '1 day ago',
    comments: []
  }
];

export const initialChallenges: Challenge[] = [
  {
    id: 'ch-1',
    title: 'Plastic-Free Bengaluru Week',
    description: 'Recycle at least 10 plastic bottles at smart bins across Bengaluru and pledge to use cloth bags for 7 consecutive days.',
    bannerImage: 'https://images.unsplash.com/photo-1526951521990-620dc14c214b?auto=format&fit=crop&w=800&q=80',
    rewardGP: 750,
    rewardXP: 1200,
    participantsCount: 3420,
    totalTargetKg: 10,
    currentProgressKg: 6.8,
    deadline: '4 days left',
    isJoined: true,
    tags: ['Swachh Bharat', 'Plastic-Free', 'Trending']
  },
  {
    id: 'ch-2',
    title: 'Clean Your Mohalla / Street Drive',
    description: 'Pick up neighborhood litter along your street, dispose into smart bins, and submit a verified photo to earn maximum green karma.',
    bannerImage: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80',
    rewardGP: 500,
    rewardXP: 800,
    participantsCount: 1890,
    totalTargetKg: 5,
    currentProgressKg: 3.2,
    deadline: '6 days left',
    isJoined: false,
    tags: ['Community Mohalla', 'Action']
  },
  {
    id: 'ch-3',
    title: 'Swachh Campus Mega Drive',
    description: 'University and college youth unite! Divert 5,000 KG of campus waste from landfills across 20 smart bins.',
    bannerImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
    rewardGP: 1000,
    rewardXP: 2000,
    participantsCount: 5120,
    totalTargetKg: 5000,
    currentProgressKg: 3890,
    deadline: '12 days left',
    isJoined: true,
    tags: ['College Campus', 'Mega Reward']
  },
  {
    id: 'ch-4',
    title: 'Recycle 5 KG in a Single Weekend',
    description: 'Sort your household cardboard packaging, metal cans, and plastic containers for drop-off at nearest smart bin.',
    bannerImage: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    rewardGP: 300,
    rewardXP: 500,
    participantsCount: 940,
    totalTargetKg: 5,
    currentProgressKg: 1.5,
    deadline: '2 days left',
    isJoined: false,
    tags: ['Fast Track', 'Weekend Mission']
  }
];
