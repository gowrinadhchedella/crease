-- project_delivery_events previously only updated match_innings' team totals
-- (runs/wickets/overs/extras). It never touched batting_entries /
-- bowling_entries — the tables that actually drive the visible scorecard's
-- batter and bowler rows — so scoring a ball through the delivery-event flow
-- (Scorer Sam) moved the team score but left "No batting entries yet" /
-- "No bowling entries yet" showing forever. This derives both tables from
-- match_delivery_events on every projection, same as the team totals are.
--
-- Note: this makes delivery events the authoritative source for
-- batting_entries/bowling_entries once any ball has been scored through
-- them — the manual "Edit scorecard" form's entries for this innings will
-- be overwritten by the next ball recorded via delivery events.
create or replace function public.project_delivery_events(p_match_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_innings record;
  v_runs integer;
  v_wickets integer;
  v_extras integer;
  v_legal_balls integer;
begin
  for v_innings in select id, innings_number from public.match_innings where match_id = p_match_id loop
    select coalesce(sum(runs), 0), count(*) filter (where event_type = 'wicket'), coalesce(sum(extras), 0),
      count(*) filter (where event_type not in ('wide', 'no_ball', 'penalty_runs'))
      into v_runs, v_wickets, v_extras, v_legal_balls
      from public.match_delivery_events where match_id = p_match_id and innings_number = v_innings.innings_number;
    update public.match_innings set
      runs = v_runs,
      wickets = least(v_wickets, 15),
      extras = v_extras,
      overs = floor(v_legal_balls / 6)::numeric + ((v_legal_balls % 6)::numeric / 10),
      updated_at = now()
    where id = v_innings.id;

    delete from public.batting_entries where innings_id = v_innings.id;
    insert into public.batting_entries (innings_id, user_id, batting_order, runs, balls, fours, sixes, dismissal)
    select
      v_innings.id,
      e.striker_id,
      row_number() over (order by min(e.delivery_number)),
      coalesce(sum(e.runs - e.extras), 0),
      count(*) filter (where e.event_type not in ('wide', 'no_ball', 'penalty_runs')),
      count(*) filter (where e.event_type = 'four'),
      count(*) filter (where e.event_type = 'six'),
      coalesce(
        (select d.dismissal_type from public.match_delivery_events d
         where d.match_id = p_match_id and d.innings_number = v_innings.innings_number
           and d.striker_id = e.striker_id and d.event_type = 'wicket'
         order by d.delivery_number desc limit 1),
        'not_out'
      )
    from public.match_delivery_events e
    where e.match_id = p_match_id and e.innings_number = v_innings.innings_number and e.striker_id is not null
    group by e.striker_id;

    delete from public.bowling_entries where innings_id = v_innings.id;
    insert into public.bowling_entries (innings_id, user_id, overs, maidens, runs, wickets)
    with per_ball as (
      select
        e.bowler_id,
        e.event_type,
        e.runs,
        row_number() over (partition by e.bowler_id order by e.delivery_number) as ball_seq
      from public.match_delivery_events e
      where e.match_id = p_match_id and e.innings_number = v_innings.innings_number and e.bowler_id is not null
        and e.event_type not in ('wide', 'no_ball', 'penalty_runs')
    ),
    per_over as (
      select bowler_id, floor((ball_seq - 1) / 6) as bowler_over,
        sum(case when event_type not in ('bye', 'leg_bye') then runs else 0 end) as over_runs,
        count(*) as balls_in_over
      from per_ball
      group by bowler_id, floor((ball_seq - 1) / 6)
    ),
    maiden_counts as (
      select bowler_id, count(*) as maidens
      from per_over
      where over_runs = 0 and balls_in_over = 6
      group by bowler_id
    ),
    bowler_totals as (
      select
        e.bowler_id,
        count(*) filter (where e.event_type not in ('wide', 'no_ball', 'penalty_runs')) as legal_balls,
        coalesce(sum(e.runs) filter (where e.event_type not in ('bye', 'leg_bye')), 0) as conceded,
        count(*) filter (where e.event_type = 'wicket' and e.dismissal_type in ('bowled', 'caught', 'lbw', 'stumped', 'hit_wicket')) as wkts
      from public.match_delivery_events e
      where e.match_id = p_match_id and e.innings_number = v_innings.innings_number and e.bowler_id is not null
      group by e.bowler_id
    )
    select
      v_innings.id,
      bt.bowler_id,
      floor(bt.legal_balls / 6)::numeric + ((bt.legal_balls % 6)::numeric / 10),
      coalesce(mc.maidens, 0),
      bt.conceded,
      bt.wkts
    from bowler_totals bt
    left join maiden_counts mc on mc.bowler_id = bt.bowler_id;
  end loop;
end;
$$;
