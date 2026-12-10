
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import {
  Trophy,
  Medal,
  Sparkles,
  Loader2,
  Award,
  Crown,
  Users,
  RefreshCw,
} from 'lucide-react';

import { supabase } from '../../../lib/supabase/client';
import type { HackathonResult } from '../../../types';

const WINNER_TEAM_CODE = 'DAV-26-071';

const RUNNER_UP_TEAM_CODES = [
  'DAV-26-086',
  'DAV-26-065',
  'DAV-26-003',
  'DAV-26-064',
];

const TEAM_DISPLAY_NAMES: Record<string, string> = {
  'DAV-26-071': 'Dr. Strange',
  'DAV-26-086': 'Metric Minds',
  'DAV-26-065': 'Outlier Minds',
  'DAV-26-003': 'The Gang',
  'DAV-26-064': 'NeuroX',
};

const formatPrize = (amount: number | string | null | undefined) => {
  const value = Number(amount ?? 0);

  return `₹${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(value)}/-`;
};

interface TeamDetailsProps {
  leaderName?: string | null;
  memberNames?: string[] | null;
}

const TeamDetails: React.FC<TeamDetailsProps> = ({
  leaderName,
  memberNames,
}) => {
  return (
    <div className="mt-7 rounded-xl border border-white/10 bg-black/20 p-5 text-left">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#36D9FF]">
          TEAM LEADER
        </p>

        <p className="mt-2 text-sm font-semibold text-white sm:text-base">
          {leaderName || 'Not available'}
        </p>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#36D9FF]">
          TEAM MEMBERS
        </p>

        {memberNames && memberNames.length > 0 ? (
          <div className="mt-3 space-y-2">
            {memberNames.map((member, index) => (
              <div
                key={`${member}-${index}`}
                className="flex items-start gap-3"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 font-mono text-[10px] text-[#A5AFBD]">
                  {index + 1}
                </span>

                <p className="text-sm font-medium text-[#D8DEE8]">
                  {member}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#8B96A5]">
            No additional members
          </p>
        )}
      </div>
    </div>
  );
};

export const ResultsSection: React.FC = () => {
  const [results, setResults] = useState<HackathonResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const loadResults = useCallback(async () => {
    if (!supabase) {
      setResults([]);
      setLoadError(true);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setLoadError(false);

      const { data, error } = await supabase.rpc(
        'get_published_results'
      );

      if (error) {
        throw error;
      }

      setResults((data ?? []) as HackathonResult[]);
    } catch (error) {
      console.error('Failed to load NIErnaya results:', error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResults();
  }, [loadResults, retryCount]);

  const { winner, runnersUp } = useMemo(() => {
    const winnerResult = results.find(
      (result) => result.team_code === WINNER_TEAM_CODE
    );

    const runnerResults = RUNNER_UP_TEAM_CODES
      .map((teamCode) =>
        results.find((result) => result.team_code === teamCode)
      )
      .filter(
        (result): result is HackathonResult => Boolean(result)
      );

    return {
      winner: winnerResult,
      runnersUp: runnerResults,
    };
  }, [results]);

  const totalPrize = useMemo(() => {
    return results.reduce(
      (total, result) =>
        total + Number(result.prize_amount ?? 0),
      0
    );
  }, [results]);

  const displayName = (result: HackathonResult) => {
    return TEAM_DISPLAY_NAMES[result.team_code] ?? result.team_name;
  };

  const retryLoading = () => {
    setRetryCount((count) => count + 1);
  };

  return (
    <section
      id="results"
      className="relative overflow-hidden border-t border-white/5 bg-[#07090D] px-4 py-16 sm:py-24 md:px-8"
    >
      {/* BACKGROUND EFFECTS */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-[#FF7A30]/[0.06] blur-[100px]" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[#36D9FF]/[0.04] blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mx-auto mb-12 max-w-4xl text-center sm:mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FF7A30]/30 bg-[#FF7A30]/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FF7A30]">
            <Trophy className="h-4 w-4" />
            OFFICIAL GRAND FINALE RESULTS
          </div>

          <h2 className="font-display text-3xl font-black tracking-tight text-white sm:text-5xl md:text-6xl">
            NIErnaya <span className="text-[#FF7A30]">2026</span>
          </h2>

          <p className="mt-3 font-mono text-sm font-bold uppercase tracking-[0.25em] text-[#36D9FF] sm:text-base">
            FROM DATA TO DECISION
          </p>

          <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-[#A5AFBD] sm:text-base">
            After an intense and closely contested Grand Finale,
            the top five teams demonstrated exceptional analytical
            thinking, data-driven insights, meaningful visualizations,
            and innovative solutions.
          </p>

          <p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-[#A5AFBD] sm:text-base">
            Following detailed jury evaluation and deliberation,
            one team was declared the overall winner, while the
            remaining four teams were jointly recognized as
            First Runners-Up.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="mb-5 h-10 w-10 animate-spin text-[#36D9FF]" />

            <h3 className="font-display text-lg font-bold text-white">
              LOADING OFFICIAL RESULTS
            </h3>

            <p className="mt-2 text-sm text-[#8B96A5]">
              Retrieving the published NIErnaya results...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && loadError && (
          <div className="mx-auto max-w-xl rounded-2xl border border-red-400/20 bg-[#0D1219] p-8 text-center">
            <h3 className="font-display text-lg font-bold text-white">
              UNABLE TO LOAD RESULTS
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#8B96A5]">
              We could not retrieve the official results at this
              moment. Please try again.
            </p>

            <button
              onClick={retryLoading}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#FF7A30] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#ff9257]"
            >
              <RefreshCw className="h-4 w-4" />
              TRY AGAIN
            </button>
          </div>
        )}

        {/* PENDING */}
        {!loading && !loadError && results.length === 0 && (
          <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#0D1219] p-10 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-[#121A23]">
              <Award className="h-8 w-8 text-[#8B96A5]" />
            </div>

            <h3 className="font-display text-xl font-bold text-white">
              RESULTS ARE PENDING
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#8B96A5]">
              The Grand Finale results will be displayed here
              once officially published by the NIErnaya organizing
              committee.
            </p>
          </div>
        )}

        {/* PUBLISHED RESULTS */}
        {!loading && !loadError && results.length > 0 && (
          <div className="space-y-12">

            {/* OVERALL WINNER */}
            {winner && (
              <div className="mx-auto max-w-3xl">
                <div className="mb-5 flex items-center justify-center gap-2 text-[#FFB547]">
                  <Crown className="h-5 w-5" />

                  <span className="font-mono text-xs font-black uppercase tracking-[0.25em]">
                    OVERALL WINNER
                  </span>
                </div>

                <article className="relative overflow-hidden rounded-3xl border-2 border-[#FFB547]/60 bg-gradient-to-b from-[#211A12] via-[#11151B] to-[#0D1219] p-7 text-center shadow-2xl shadow-[#FFB547]/10 sm:p-12">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#FFB547]/10 blur-3xl" />

                  <div className="relative">
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#FFB547]/50 bg-[#FFB547]/10 text-[#FFB547]">
                      <Trophy className="h-10 w-10" />
                    </div>

                    <span className="rounded-full border border-[#FFB547]/40 bg-[#FFB547]/10 px-4 py-2 font-mono text-xs font-black uppercase tracking-widest text-[#FFB547]">
                      FIRST PRIZE
                    </span>

                    <h3 className="mt-6 font-display text-3xl font-black text-white sm:text-5xl">
                      {displayName(winner)}
                    </h3>

                    <p className="mt-3 font-mono text-xs font-bold text-[#36D9FF]">
                      TEAM CODE: {winner.team_code}
                    </p>

                    <TeamDetails
                      leaderName={winner.leader_name}
                      memberNames={winner.member_names}
                    />

                    <div className="mx-auto mt-8 max-w-sm border-t border-[#FFB547]/20 pt-7">
                      <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FFB547]">
                        WINNER PRIZE
                      </p>

                      <p className="mt-2 text-4xl font-black text-white sm:text-5xl">
                        {formatPrize(winner.prize_amount)}
                      </p>
                    </div>
                  </div>
                </article>
              </div>
            )}

            {/* JOINT FIRST RUNNERS-UP */}
            {runnersUp.length > 0 && (
              <div>
                <div className="mb-8 text-center">
                  <div className="mb-3 flex items-center justify-center gap-2 text-[#36D9FF]">
                    <Medal className="h-5 w-5" />

                    <span className="font-mono text-xs font-black uppercase tracking-[0.25em]">
                      JOINT FIRST RUNNERS-UP
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-black text-white sm:text-3xl">
                    Outstanding Performances
                  </h3>

                  <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#8B96A5]">
                    These four teams are jointly recognized as
                    First Runners-Up, with an equal prize award
                    for each team.
                  </p>
                </div>

                <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2">
                  {runnersUp.map((result, index) => (
                    <article
                      key={result.result_id ?? result.team_code}
                      className="group rounded-2xl border border-white/10 bg-[#0D1219] p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#36D9FF]/50 hover:bg-[#101923] sm:p-8"
                    >
                      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#36D9FF]/30 bg-[#36D9FF]/10 text-[#36D9FF]">
                        {index === 0 ? (
                          <Medal className="h-7 w-7" />
                        ) : (
                          <Sparkles className="h-7 w-7" />
                        )}
                      </div>

                      <span className="font-mono text-xs font-black uppercase tracking-[0.18em] text-[#36D9FF]">
                        JOINT FIRST RUNNER-UP
                      </span>

                      <h4 className="mt-3 font-display text-2xl font-black text-white">
                        {displayName(result)}
                      </h4>

                      <p className="mt-3 font-mono text-xs font-bold text-[#36D9FF]">
                        TEAM CODE: {result.team_code}
                      </p>

                      <TeamDetails
                        leaderName={result.leader_name}
                        memberNames={result.member_names}
                      />

                      <div className="mt-6 border-t border-white/10 pt-5">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B96A5]">
                          PRIZE AWARDED
                        </p>

                        <p className="mt-2 text-3xl font-black text-white">
                          {formatPrize(result.prize_amount)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* SUMMARY */}
            <div className="mx-auto max-w-4xl border-t border-white/10 pt-8">
              <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#0D1219] p-5">
                  <Trophy className="mx-auto mb-3 h-6 w-6 text-[#FFB547]" />

                  <p className="text-2xl font-black text-white">
                    {winner ? 1 : 0}
                  </p>

                  <p className="mt-1 text-xs font-mono uppercase tracking-wider text-[#8B96A5]">
                    Overall Winner
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0D1219] p-5">
                  <Users className="mx-auto mb-3 h-6 w-6 text-[#36D9FF]" />

                  <p className="text-2xl font-black text-white">
                    {runnersUp.length}
                  </p>

                  <p className="mt-1 text-xs font-mono uppercase tracking-wider text-[#8B96A5]">
                    Joint First Runners-Up
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0D1219] p-5">
                  <Award className="mx-auto mb-3 h-6 w-6 text-[#10B981]" />

                  <p className="text-2xl font-black text-white">
                    {formatPrize(totalPrize)}
                  </p>

                  <p className="mt-1 text-xs font-mono uppercase tracking-wider text-[#8B96A5]">
                    Total Prize Distribution
                  </p>
                </div>
              </div>
            </div>

            <p className="text-center text-xs leading-6 text-[#697586]">
              Official results of NIErnaya 2026 – From Data to Decision.
              Published by the organizing and faculty committee.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
