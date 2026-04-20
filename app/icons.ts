import { Phone, Mail, CheckCircle, UserPlus, HelpCircle, type LucideIcon } from 'lucide-react';

// Using Record<string, LucideIcon> allows you to index it with a string safely
export const ActivitiesIcons: Record<string, LucideIcon> = {
  Phone,
  Mail,
  CheckCircle,
  UserPlus,
};

// Always export a fallback for safety
export const FALLBACK_ICON = HelpCircle;
