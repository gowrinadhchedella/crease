-- Enums

create type player_role as enum ('batsman', 'bowler', 'all_rounder', 'wicket_keeper');

create type batting_style as enum ('right_handed', 'left_handed');

create type bowling_style as enum ('fast', 'medium', 'spin', 'other', 'none');

create type skill_level as enum ('beginner', 'intermediate', 'advanced', 'professional');

create type ball_preference as enum ('tennis', 'leather', 'both');

create type preferred_time as enum ('morning', 'afternoon', 'evening', 'night');

create type availability_status as enum ('available', 'unavailable');

create type match_format as enum ('t20', 't10', 'odi', 'custom');

create type ball_type as enum ('tennis', 'leather');

create type match_status as enum ('upcoming', 'live', 'completed', 'cancelled');

create type team_label as enum ('team_a', 'team_b');

create type join_request_status as enum ('pending', 'accepted', 'rejected', 'cancelled');

create type invitation_status as enum ('pending', 'accepted', 'declined', 'expired', 'cancelled');

create type connection_status as enum ('pending', 'accepted', 'rejected');

create type notification_type as enum (
  'join_request_received',
  'join_request_accepted',
  'join_request_rejected',
  'invitation_received',
  'invitation_accepted',
  'invitation_declined',
  'connection_request_received',
  'connection_request_accepted',
  'waitlist_slot_opened',
  'team_full',
  'match_reminder',
  'match_cancelled',
  'removed_from_match',
  'subscription_activated',
  'subscription_expiring',
  'generic'
);

create type subscription_status as enum ('active', 'cancelled', 'expired', 'past_due');

create type payment_status as enum ('created', 'authorized', 'captured', 'failed', 'refunded');
