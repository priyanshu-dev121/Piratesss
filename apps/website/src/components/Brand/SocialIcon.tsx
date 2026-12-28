import React from 'react';
import {
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageSquare,
  Share2,
  Youtube,
} from 'lucide-react';
import type { SocialLink } from '../../data/site';

interface SocialIconProps {
  platform: SocialLink['platform'];
  className?: string;
}

export const SocialIcon: React.FC<SocialIconProps> = ({
  platform,
  className = 'h-4 w-4',
}) => {
  switch (platform) {
    case 'instagram':
      return <Instagram className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'discord':
      return <MessageSquare className={className} />;
    case 'website':
      return <Globe className={className} />;
    case 'x':
    default:
      return <Share2 className={className} />;
  }
};
