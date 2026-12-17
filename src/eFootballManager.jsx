import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  Trophy,
  Plus,
  Trash2,
  Users,
  Calendar,
  BarChart3,
  ArrowLeft,
  CheckCircle2,
  Shield,
  Award,
  Target,
  ChevronRight,
  Database,
  X,
  AlertCircle,
  Sparkles,
  Play,
  Edit3,
} from 'lucide-react';

// =============================================================================
// 1. CONFIGURACIÓN DE FIREBASE FIRESTORE (TIEMPO REAL)
// =============================================================================

const firebaseConfig = {
  apiKey: "AIzaSyBsY5qIG3mmAeGrFFWLDpExlF70GRdq8sE",
  authDomain: "efootball-competition-manager.firebaseapp.com",
  projectId: "efootball-competition-manager",
  storageBucket: "efootball-competition-manager.firebasestorage.app",
  messagingSenderId: "638428369154",
  appId: "1:638428369154:web:3ab99e52bf9e3d47b2b21b",
  measurementId: "G-Y1TMC6TG14"
};

let db = null;
let firestoreDocRef = null;
try {
  const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(firebaseApp);
  firestoreDocRef = doc(db, 'appData', 'main');
} catch (err) {
  console.error('Error inicializando Firebase:', err);
}

// =============================================================================
// 2. CONSTANTES, TEMÁTICAS REALES Y SUGERENCIAS DE CLUBES
// =============================================================================

const STORAGE_KEY = 'efootball_comp_manager_v3';

const POPULAR_CLUBS = [
  'FC Barcelona',
  'Real Madrid',
  'Atlético de Madrid',
  'Manchester City',
  'Liverpool',
  'Arsenal',
  'Bayern Múnich',
  'Borussia Dortmund',
  'PSG',
  'Inter de Milán',
  'AC Milan',
  'Juventus',
  'Napoli',
  'Chelsea',
  'Manchester United',
  'Tottenham',
  'Sevilla FC',
  'Real Betis',
  'Real Sociedad',
  'Athletic Club',
  'Villarreal',
  'Girona FC',
  'Bayer Leverkusen',
  'Benfica',
  'FC Porto',
  'Ajax',
];

const COMPETITION_THEMES = {
  champions: {
    id: 'champions',
    name: 'Champions League',
    primary: '#0B163F',
    secondary: '#1E3A8A',
    accent: '#60A5FA',
    badgeBg: 'rgba(96, 165, 250, 0.2)',
    fontFamily: '"Georgia", serif',
    svgType: 'stars',
  },
  laliga: {
    id: 'laliga',
    name: 'LaLiga',
    primary: '#FF4B44',
    secondary: '#111827',
    accent: '#FFFFFF',
    badgeBg: 'rgba(255, 255, 255, 0.2)',
    fontFamily: '"Inter", system-ui, sans-serif',
    svgType: 'circle',
  },
  premier: {
    id: 'premier',
    name: 'Premier League',
    primary: '#38003C',
    secondary: '#04F5FF',
    accent: '#00FF85',
    badgeBg: 'rgba(0, 255, 133, 0.2)',
    fontFamily: '"Trebuchet MS", system-ui, sans-serif',
    svgType: 'crown',
  },
  bundesliga: {
    id: 'bundesliga',
    name: 'Bundesliga',
    primary: '#D20515',
    secondary: '#1A1A1A',
    accent: '#FFFFFF',
    badgeBg: 'rgba(255, 255, 255, 0.2)',
    fontFamily: '"Impact", "Arial Black", sans-serif',
    svgType: 'diamond',
  },
  seriea: {
    id: 'seriea',
    name: 'Serie A',
    primary: '#024494',
    secondary: '#008FD7',
    accent: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.2)',
    fontFamily: '"Georgia", serif',
    svgType: 'shield',
  },
  mundial: {
    id: 'mundial',
    name: 'Mundial',
    primary: '#56042C',
    secondary: '#8A1538',
    accent: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.2)',
    fontFamily: '"Georgia", serif',
    svgType: 'globe',
  },
  eurocopa: {
    id: 'eurocopa',
    name: 'Eurocopa',
    primary: '#143CDA',
    secondary: '#0A1F7A',
    accent: '#FACC15',
    badgeBg: 'rgba(250, 204, 21, 0.2)',
    fontFamily: '"Inter", system-ui, sans-serif',
    svgType: 'trophy',
  },
  europa: {
    id: 'europa',
    name: 'Europa League',
    primary: '#0F0F0F',
    secondary: '#1F1F1F',
    accent: '#FF6900',
    badgeBg: 'rgba(255, 105, 0, 0.2)',
    fontFamily: '"Inter", system-ui, sans-serif',
    svgType: 'stripes',
  },
  copa: {
    id: 'copa',
    name: 'Copa del Rey',
    primary: '#8B0000',
    secondary: '#111111',
    accent: '#FBBF24',
    badgeBg: 'rgba(251, 191, 36, 0.2)',
    fontFamily: '"Georgia", serif',
    svgType: 'crown',
  },
  ligue1: {
    id: 'ligue1',
    name: 'Ligue 1',
    primary: '#091C3E',
    secondary: '#112B5B',
    accent: '#CDFB0A',
    badgeBg: 'rgba(205, 251, 10, 0.2)',
    fontFamily: '"Inter", system-ui, sans-serif',
    svgType: 'hexagon',
  },
};

const THEME_LIST = Object.values(COMPETITION_THEMES);

function ThemeLogo({ themeId, size = 40 }) {
  const theme = COMPETITION_THEMES[themeId] || COMPETITION_THEMES.champions;
  const stroke = theme.accent || '#FFFFFF';

  return (
    <div
      className="flex items-center justify-center rounded-xl shrink-0 border border-white/20 shadow-sm"
      style={{
        width: size,
        height: size,
        backgroundColor: 'rgba(255,255,255,0.1)',
      }}
    >
      <svg
        width={size * 0.6}
        height={size * 0.6}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {theme.svgType === 'stars' && (
          <>
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </>
        )}
        {theme.svgType === 'circle' && (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 0 0 18" fill={stroke} fillOpacity="0.25" />
          </>
        )}
        {theme.svgType === 'crown' && (
          <path d="M2 18L4 7l5 4 3-6 3 6 5-4 2 11H2z" />
        )}
        {theme.svgType === 'diamond' && (
          <polygon points="12 2 22 12 12 22 2 12 12 2" />
        )}
        {theme.svgType === 'shield' && (
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        )}
        {theme.svgType === 'globe' && (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <ellipse cx="12" cy="12" rx="4" ry="9" />
          </>
        )}
        {theme.svgType === 'trophy' && (
          <>
            <path d="M6 9H4a2 2 0 0 1 0-4h2" />
            <path d="M18 9h2a2 2 0 0 0 0-4h-2" />
            <path d="M6 4h12v5a6 6 0 0 1-12 0V4z" />
            <path d="M12 15v5" />
            <path d="M8 20h8" />
          </>
        )}
        {theme.svgType === 'stripes' && (
          <>
            <path d="M4 19L12 5l8 14" />
            <path d="M8 19l4-7 4 7" />
          </>
        )}
        {theme.svgType === 'hexagon' && (
          <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
        )}
      </svg>
    </div>
  );
}

// =============================================================================
// 2. UTILIDADES DE CALENDARIO, CLASIFICACIÓN Y DESEMPATES
// =============================================================================

const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

function getRoundNameByCount(teamCount) {
  if (teamCount <= 2) return 'Final';
  if (teamCount <= 4) return 'Semifinales';
  if (teamCount <= 8) return 'Cuartos de Final';
  return 'Octavos de Final';
}

function generateLeagueMatches(competitionId, participants, legs = 2) {
  const list = [...participants];
  if (list.length % 2 !== 0) {
    list.push({ playerId: '__BYE__', playerName: 'Descansa', club: 'Descansa' });
  }
  const n = list.length;
  const totalRounds = n - 1;
  const half = n / 2;
  const matches = [];

  for (let round = 0; round < totalRounds; round++) {
    for (let i = 0; i < half; i++) {
      const home = list[i];
      const away = list[n - 1 - i];
      if (home.playerId !== '__BYE__' && away.playerId !== '__BYE__') {
        const isSwap = round % 2 === 1 && i === 0;
        const h = isSwap ? away : home;
        const a = isSwap ? home : away;
        matches.push({
          id: uid('m'),
          competitionId,
          phase: 'league',
          roundName: `Jornada ${round + 1}`,
          roundOrder: round + 1,
          homePlayerId: h.playerId,
          homePlayerName: h.playerName,
          homeClub: h.club,
          awayPlayerId: a.playerId,
          awayPlayerName: a.playerName,
          awayClub: a.club,
          status: 'pending',
          homeScore: null,
          awayScore: null,
          winnerPlayerId: null,
          events: [],
          stats: null,
        });
      }
    }
    const last = list.pop();
    list.splice(1, 0, last);
  }

  if (legs === 2) {
    const returnMatches = matches.map((m) => ({
      ...m,
      id: uid('m'),
      roundName: `Jornada ${m.roundOrder + totalRounds}`,
      roundOrder: m.roundOrder + totalRounds,
      homePlayerId: m.awayPlayerId,
      homePlayerName: m.awayPlayerName,
      homeClub: m.awayClub,
      awayPlayerId: m.homePlayerId,
      awayPlayerName: m.homePlayerName,
      awayClub: m.homeClub,
    }));
    return [...matches, ...returnMatches];
  }

  return matches;
}

function generateSeriesMatches({
  competitionId,
  phase,
  roundName,
  roundOrder,
  tieId,
  home,
  away,
  format = 'partido_unico',
  neutralVenue = false,
}) {
  const isBye = home.playerId === '__BYE__' || away.playerId === '__BYE__';
  if (isBye) {
    return [
      {
        id: uid('m'),
        competitionId,
        phase,
        roundName,
        roundOrder,
        tieId,
        homePlayerId: home.playerId,
        homePlayerName: home.playerName,
        homeClub: home.club,
        awayPlayerId: away.playerId,
        awayPlayerName: away.playerName,
        awayClub: away.club,
        status: 'played',
        homeScore: home.playerId === '__BYE__' ? 0 : 3,
        awayScore: away.playerId === '__BYE__' ? 0 : 3,
        winnerPlayerId: home.playerId === '__BYE__' ? away.playerId : home.playerId,
        tieBreakMethod: 'bye',
        events: [],
        stats: null,
        neutralVenue: true,
      },
    ];
  }

  if (format === 'ida_vuelta') {
    return [
      {
        id: uid('m'),
        competitionId,
        phase,
        roundName,
        roundOrder,
        leg: 1,
        tieId,
        homePlayerId: home.playerId,
        homePlayerName: home.playerName,
        homeClub: home.club,
        awayPlayerId: away.playerId,
        awayPlayerName: away.playerName,
        awayClub: away.club,
        status: 'pending',
        homeScore: null,
        awayScore: null,
        winnerPlayerId: null,
        events: [],
        stats: null,
        neutralVenue: false,
      },
      {
        id: uid('m'),
        competitionId,
        phase,
        roundName,
        roundOrder,
        leg: 2,
        tieId,
        homePlayerId: away.playerId,
        homePlayerName: away.playerName,
        homeClub: away.club,
        awayPlayerId: home.playerId,
        awayPlayerName: home.playerName,
        awayClub: home.club,
        status: 'pending',
        homeScore: null,
        awayScore: null,
        winnerPlayerId: null,
        events: [],
        stats: null,
        neutralVenue: false,
      },
    ];
  }

  if (format === 'bo3' || format === 'bo5') {
    const totalGames = format === 'bo3' ? 3 : 5;
    const out = [];
    for (let g = 1; g <= totalGames; g++) {
      const swap = g % 2 === 0;
      const h = swap ? away : home;
      const a = swap ? home : away;
      out.push({
        id: uid('m'),
        competitionId,
        phase,
        roundName,
        roundOrder,
        leg: g,
        tieId,
        seriesBestOf: totalGames,
        homePlayerId: h.playerId,
        homePlayerName: h.playerName,
        homeClub: h.club,
        awayPlayerId: a.playerId,
        awayPlayerName: a.playerName,
        awayClub: a.club,
        status: 'pending',
        homeScore: null,
        awayScore: null,
        winnerPlayerId: null,
        events: [],
        stats: null,
        neutralVenue: true,
      });
    }
    return out;
  }

  return [
    {
      id: uid('m'),
      competitionId,
      phase,
      roundName,
      roundOrder,
      tieId,
      homePlayerId: home.playerId,
      homePlayerName: home.playerName,
      homeClub: home.club,
      awayPlayerId: away.playerId,
      awayPlayerName: away.playerName,
      awayClub: away.club,
      status: 'pending',
      homeScore: null,
      awayScore: null,
      winnerPlayerId: null,
      events: [],
      stats: null,
      neutralVenue,
    },
  ];
}

function generateInitialCupMatches(competitionId, participants, rules) {
  const shuffled = [...participants];
  // Determina potencia de 2 superior
  let bracketSize = 2;
  while (bracketSize < shuffled.length) bracketSize *= 2;
  while (shuffled.length < bracketSize) {
    shuffled.push({ playerId: '__BYE__', playerName: 'Pase directo', club: 'BYE' });
  }
  const roundName = getRoundNameByCount(bracketSize);
  const isFinal = roundName === 'Final';
  const format = isFinal ? rules.finalFormat || 'partido_unico' : rules.format || 'partido_unico';

  const matches = [];
  for (let i = 0; i < bracketSize; i += 2) {
    const home = shuffled[i];
    const away = shuffled[i + 1];
    matches.push(
      ...generateSeriesMatches({
        competitionId,
        phase: 'knockout',
        roundName,
        roundOrder: 1,
        tieId: `cup_r1_${i}`,
        home,
        away,
        format,
        neutralVenue: format === 'partido_unico',
      })
    );
  }
  return matches;
}

function calculateStandings(participants = [], matches = [], rules = {}) {
  const winPts = Number(rules.pointsWin ?? 3);
  const drawPts = Number(rules.pointsDraw ?? 1);
  const tieBreaker = rules.tieBreaker || 'gd';

  const table = {};
  participants.forEach((p) => {
    table[p.playerId] = {
      playerId: p.playerId,
      playerName: p.playerName,
      club: p.club,
      pj: 0,
      pg: 0,
      pe: 0,
      pp: 0,
      gf: 0,
      gc: 0,
      dg: 0,
      pts: 0,
      cs: 0,
    };
  });

  const played = matches.filter((m) => m.phase === 'league' && m.status === 'played');
  played.forEach((m) => {
    const h = table[m.homePlayerId];
    const a = table[m.awayPlayerId];
    if (!h || !a) return;
    const hs = Number(m.homeScore ?? 0);
    const as = Number(m.awayScore ?? 0);
    h.pj += 1;
    a.pj += 1;
    h.gf += hs;
    h.gc += as;
    a.gf += as;
    a.gc += hs;
    if (as === 0) h.cs += 1;
    if (hs === 0) a.cs += 1;
    if (hs > as) {
      h.pg += 1;
      a.pp += 1;
      h.pts += winPts;
    } else if (as > hs) {
      a.pg += 1;
      h.pp += 1;
      a.pts += winPts;
    } else {
      h.pe += 1;
      a.pe += 1;
      h.pts += drawPts;
      a.pts += drawPts;
    }
  });

  const arr = Object.values(table).map((r) => ({ ...r, dg: r.gf - r.gc }));

  const compareH2H = (idA, idB) => {
    const h2h = played.filter(
      (m) =>
        (m.homePlayerId === idA && m.awayPlayerId === idB) ||
        (m.homePlayerId === idB && m.awayPlayerId === idA)
    );
    if (h2h.length === 0) return 0;
    let ptsA = 0;
    let ptsB = 0;
    let gfA = 0;
    let gfB = 0;
    h2h.forEach((m) => {
      const hs = Number(m.homeScore ?? 0);
      const as = Number(m.awayScore ?? 0);
      if (m.homePlayerId === idA) {
        gfA += hs;
        gfB += as;
        if (hs > as) ptsA += winPts;
        else if (as > hs) ptsB += winPts;
        else {
          ptsA += drawPts;
          ptsB += drawPts;
        }
      } else {
        gfB += hs;
        gfA += as;
        if (hs > as) ptsB += winPts;
        else if (as > hs) ptsA += winPts;
        else {
          ptsA += drawPts;
          ptsB += drawPts;
        }
      }
    });
    if (ptsB !== ptsA) return ptsB - ptsA;
    if (gfB - gfA !== 0) return gfB - gfA;
    return 0;
  };

  arr.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (tieBreaker === 'h2h') {
      const h = compareH2H(a.playerId, b.playerId);
      if (h !== 0) return h;
    }
    if (tieBreaker === 'gf') {
      if (b.gf !== a.gf) return b.gf - a.gf;
    }
    if (b.dg !== a.dg) return b.dg - a.dg;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.playerName.localeCompare(b.playerName);
  });

  return arr;
}

function getTieWinner(tieMatches, participants = []) {
  if (!tieMatches || tieMatches.length === 0) return null;
  const first = tieMatches[0];
  const idA = first.homePlayerId;
  const idB = first.awayPlayerId;

  const findParticipant = (pid, fallbackName, fallbackClub) =>
    participants.find((p) => p.playerId === pid) || {
      playerId: pid,
      playerName: fallbackName,
      club: fallbackClub,
    };

  if (idB === '__BYE__') return findParticipant(idA, first.homePlayerName, first.homeClub);
  if (idA === '__BYE__') return findParticipant(idB, first.awayPlayerName, first.awayClub);

  // Para series al mejor de 3 o 5 se puede decidir antes de jugar todos
  if (first.seriesBestOf) {
    const needed = Math.ceil(first.seriesBestOf / 2);
    let winsA = 0;
    let winsB = 0;
    tieMatches
      .filter((m) => m.status === 'played')
      .forEach((m) => {
        if (m.winnerPlayerId === idA) winsA += 1;
        else if (m.winnerPlayerId === idB) winsB += 1;
      });
    if (winsA >= needed) return findParticipant(idA, first.homePlayerName, first.homeClub);
    if (winsB >= needed) return findParticipant(idB, first.awayPlayerName, first.awayClub);
    return null;
  }

  if (tieMatches.some((m) => m.status !== 'played')) return null;

  let goalsA = 0;
  let goalsB = 0;
  tieMatches.forEach((m) => {
    const hs = Number(m.homeScore ?? 0);
    const as = Number(m.awayScore ?? 0);
    if (m.homePlayerId === idA) {
      goalsA += hs;
      goalsB += as;
    } else {
      goalsB += hs;
      goalsA += as;
    }
  });

  let winnerId = null;
  if (goalsA > goalsB) winnerId = idA;
  else if (goalsB > goalsA) winnerId = idB;
  else {
    const last = tieMatches[tieMatches.length - 1];
    winnerId = last.winnerPlayerId || null;
  }

  if (!winnerId) return null;
  return winnerId === idA
    ? findParticipant(idA, first.homePlayerName, first.homeClub)
    : findParticipant(idB, first.awayPlayerName, first.awayClub);
}

function getFinalistPair(compMatches, participants = []) {
  const finalMatches = compMatches.filter((m) => {
    const rn = (m.roundName || '').toLowerCase();
    return (
      rn.includes('final') &&
      !rn.includes('semi') &&
      !rn.includes('cuarto') &&
      !rn.includes('octavo')
    );
  });
  if (finalMatches.length === 0) return null;
  const first = finalMatches[0];
  const winner = getTieWinner(finalMatches, participants);
  if (!winner) return null;
  const runnerUpId = winner.playerId === first.homePlayerId ? first.awayPlayerId : first.homePlayerId;
  const runnerUp =
    participants.find((p) => p.playerId === runnerUpId) ||
    (runnerUpId === first.homePlayerId
      ? { playerId: first.homePlayerId, playerName: first.homePlayerName, club: first.homeClub }
      : { playerId: first.awayPlayerId, playerName: first.awayPlayerName, club: first.awayClub });
  return { winner, runnerUp };
}

function computeCompetitionStats(participants = [], matches = []) {
  const byPlayer = {};
  participants.forEach((p) => {
    byPlayer[p.playerId] = {
      playerId: p.playerId,
      playerName: p.playerName,
      club: p.club,
      pj: 0,
      gf: 0,
      gc: 0,
      cs: 0,
      possSum: 0,
      possCount: 0,
      shotsFor: 0,
      shotsAgainst: 0,
      sotFor: 0,
      sotAgainst: 0,
      statsGames: 0,
    };
  });

  const scorers = {};
  const assists = {};

  matches
    .filter((m) => m.status === 'played' && m.homePlayerId !== '__BYE__' && m.awayPlayerId !== '__BYE__')
    .forEach((m) => {
      const h = byPlayer[m.homePlayerId];
      const a = byPlayer[m.awayPlayerId];
      const hs = Number(m.homeScore ?? 0);
      const as = Number(m.awayScore ?? 0);
      if (h) {
        h.pj += 1;
        h.gf += hs;
        h.gc += as;
        if (as === 0) h.cs += 1;
      }
      if (a) {
        a.pj += 1;
        a.gf += as;
        a.gc += hs;
        if (hs === 0) a.cs += 1;
      }
      if (m.stats) {
        const hp = Number(m.stats.homePossession ?? 50);
        const hsh = Number(m.stats.homeShots ?? 0);
        const ash = Number(m.stats.awayShots ?? 0);
        const hsot = Number(m.stats.homeSot ?? 0);
        const asot = Number(m.stats.awaySot ?? 0);
        if (h) {
          h.possSum += hp;
          h.possCount += 1;
          h.shotsFor += hsh;
          h.shotsAgainst += ash;
          h.sotFor += hsot;
          h.sotAgainst += asot;
          h.statsGames += 1;
        }
        if (a) {
          a.possSum += 100 - hp;
          a.possCount += 1;
          a.shotsFor += ash;
          a.shotsAgainst += hsh;
          a.sotFor += asot;
          a.sotAgainst += hsot;
          a.statsGames += 1;
        }
      }
      (m.events || []).forEach((ev) => {
        if (ev.scorer?.trim()) {
          const key = `${ev.scorer.trim()} (${ev.club || ''})`;
          scorers[key] = (scorers[key] || 0) + 1;
        }
        if (ev.assist?.trim()) {
          const key = `${ev.assist.trim()} (${ev.club || ''})`;
          assists[key] = (assists[key] || 0) + 1;
        }
      });
    });

  const teams = Object.values(byPlayer).map((t) => ({
    ...t,
    gfPerGame: t.pj ? (t.gf / t.pj).toFixed(2) : '0.00',
    gcPerGame: t.pj ? (t.gc / t.pj).toFixed(2) : '0.00',
    avgPoss: t.possCount ? (t.possSum / t.possCount).toFixed(1) : '—',
    shotsForPG: t.statsGames ? (t.shotsFor / t.statsGames).toFixed(1) : '—',
    shotsAgPG: t.statsGames ? (t.shotsAgainst / t.statsGames).toFixed(1) : '—',
    sotForPG: t.statsGames ? (t.sotFor / t.statsGames).toFixed(1) : '—',
    sotAgPG: t.statsGames ? (t.sotAgainst / t.statsGames).toFixed(1) : '—',
  }));

  const topScorers = Object.entries(scorers)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const topAssists = Object.entries(assists)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return { teams, topScorers, topAssists };
}

// =============================================================================
// 3. GENERADOR DE DATOS DE EJEMPLO
// =============================================================================

function buildSampleData() {
  const players = [
    { id: 'p_jose', name: 'Jose', defaultClub: 'FC Barcelona' },
    { id: 'p_carlos', name: 'Carlos', defaultClub: 'Real Madrid' },
    { id: 'p_miguel', name: 'Miguel', defaultClub: 'Manchester City' },
    { id: 'p_david', name: 'David', defaultClub: 'Bayern Múnich' },
    { id: 'p_pablo', name: 'Pablo', defaultClub: 'Liverpool' },
    { id: 'p_sergio', name: 'Sergio', defaultClub: 'Atlético de Madrid' },
  ];

  const s1Id = 'season_1';
  const s2Id = 'season_2';
  const seasons = [
    {
      id: s1Id,
      number: 1,
      name: 'Temporada 1',
      createdAt: Date.now() - 10000000,
      participants: [
        { playerId: 'p_jose', playerName: 'Jose', club: 'FC Barcelona' },
        { playerId: 'p_carlos', playerName: 'Carlos', club: 'Real Madrid' },
        { playerId: 'p_miguel', playerName: 'Miguel', club: 'Manchester City' },
        { playerId: 'p_david', playerName: 'David', club: 'Bayern Múnich' },
      ],
    },
    {
      id: s2Id,
      number: 2,
      name: 'Temporada 2',
      createdAt: Date.now() - 5000000,
      participants: [
        { playerId: 'p_jose', playerName: 'Jose', club: 'Real Madrid' },
        { playerId: 'p_carlos', playerName: 'Carlos', club: 'FC Barcelona' },
        { playerId: 'p_pablo', playerName: 'Pablo', club: 'Liverpool' },
        { playerId: 'p_sergio', playerName: 'Sergio', club: 'Atlético de Madrid' },
      ],
    },
  ];

  const s1Liga = {
    id: 'comp_s1_liga',
    seasonId: s1Id,
    type: 'liga',
    name: 'Liga Temporada 1',
    themeId: 'laliga',
    status: 'completed',
    championPlayerId: 'p_jose',
    championPlayerName: 'Jose',
    championClub: 'FC Barcelona',
    createdAt: Date.now() - 9900000,
    participants: seasons[0].participants,
    rules: {
      legs: 1,
      pointsWin: 3,
      pointsDraw: 1,
      tieBreaker: 'h2h',
      playoffs: false,
      playoffStructure: 'semis_final',
      playoffSemisFormat: 'partido_unico',
      playoffFinalFormat: 'partido_unico',
    },
  };

  const s1Copa = {
    id: 'comp_s1_copa',
    seasonId: s1Id,
    type: 'copa',
    name: 'Copa Temporada 1',
    themeId: 'copa',
    status: 'completed',
    championPlayerId: 'p_jose',
    championPlayerName: 'Jose',
    championClub: 'FC Barcelona',
    createdAt: Date.now() - 9800000,
    participants: seasons[0].participants,
    rules: {
      format: 'partido_unico',
      finalFormat: 'partido_unico',
      tieRule: 'extra_pens',
    },
  };

  const s1Super = {
    id: 'comp_s1_super',
    seasonId: s1Id,
    type: 'supercopa',
    name: 'Supercopa Temporada 1',
    themeId: 'champions',
    status: 'completed',
    championPlayerId: 'p_jose',
    championPlayerName: 'Jose',
    championClub: 'FC Barcelona',
    createdAt: Date.now() - 9700000,
    participants: seasons[0].participants,
    rules: {
      supercopaStructure: 'solo_final',
      format: 'partido_unico',
      tieRule: 'extra_pens',
    },
  };

  const s2Liga = {
    id: 'comp_s2_liga',
    seasonId: s2Id,
    type: 'liga',
    name: 'Liga Temporada 2',
    themeId: 'premier',
    status: 'active',
    createdAt: Date.now() - 4900000,
    participants: seasons[1].participants,
    rules: {
      legs: 1,
      pointsWin: 3,
      pointsDraw: 1,
      tieBreaker: 'gd',
      playoffs: true,
      playoffStructure: 'semis_final',
      playoffSemisFormat: 'partido_unico',
      playoffFinalFormat: 'bo3',
    },
  };

  const s2Copa = {
    id: 'comp_s2_copa',
    seasonId: s2Id,
    type: 'copa',
    name: 'Copa Temporada 2',
    themeId: 'europa',
    status: 'active',
    createdAt: Date.now() - 4800000,
    participants: seasons[1].participants,
    rules: {
      format: 'partido_unico',
      finalFormat: 'ida_vuelta',
      tieRule: 'extra_pens',
    },
  };

  const s2Super = {
    id: 'comp_s2_super',
    seasonId: s2Id,
    type: 'supercopa',
    name: 'Supercopa Temporada 2',
    themeId: 'mundial',
    status: 'pending',
    createdAt: Date.now() - 4700000,
    participants: seasons[1].participants,
    rules: {
      supercopaStructure: 'final_four',
      format: 'partido_unico',
      tieRule: 'extra_pens',
    },
  };

  const quickComp = {
    id: 'comp_quick_1',
    seasonId: null,
    type: 'copa',
    name: 'Eurocopa Express',
    themeId: 'eurocopa',
    status: 'completed',
    championPlayerId: 'p_carlos',
    championPlayerName: 'Carlos',
    championClub: 'Real Madrid',
    createdAt: Date.now() - 2000000,
    participants: [
      { playerId: 'p_carlos', playerName: 'Carlos', club: 'Real Madrid' },
      { playerId: 'p_miguel', playerName: 'Miguel', club: 'Manchester City' },
      { playerId: 'p_david', playerName: 'David', club: 'Bayern Múnich' },
      { playerId: 'p_pablo', playerName: 'Pablo', club: 'Liverpool' },
    ],
    rules: {
      format: 'partido_unico',
      finalFormat: 'partido_unico',
      tieRule: 'golden_goal',
    },
  };

  const competitions = [s1Liga, s1Copa, s1Super, s2Liga, s2Copa, s2Super, quickComp];

  const s1LigaMatches = generateLeagueMatches(s1Liga.id, s1Liga.participants, 1).map((m, idx) => ({
    ...m,
    status: 'played',
    homeScore: m.homePlayerId === 'p_jose' ? 3 : m.awayPlayerId === 'p_jose' ? 1 : idx % 2 === 0 ? 2 : 1,
    awayScore: m.awayPlayerId === 'p_jose' ? 3 : m.homePlayerId === 'p_jose' ? 1 : 1,
    events: [
      { scorer: 'Lewandowski', assist: 'Pedri', club: m.homeClub },
      { scorer: 'Vinícius', assist: 'Bellingham', club: m.awayClub },
    ],
    stats: {
      homePossession: 54,
      homeShots: 11,
      awayShots: 8,
      homeSot: 6,
      awaySot: 4,
    },
  }));

  const s1CopaMatches = [
    {
      id: uid('m'),
      competitionId: s1Copa.id,
      phase: 'knockout',
      roundName: 'Final',
      roundOrder: 2,
      tieId: 's1_copa_final',
      homePlayerId: 'p_jose',
      homePlayerName: 'Jose',
      homeClub: 'FC Barcelona',
      awayPlayerId: 'p_carlos',
      awayPlayerName: 'Carlos',
      awayClub: 'Real Madrid',
      status: 'played',
      homeScore: 2,
      awayScore: 1,
      winnerPlayerId: 'p_jose',
      events: [{ scorer: 'Lamine Yamal', assist: 'Pedri', club: 'FC Barcelona' }],
      stats: { homePossession: 58, homeShots: 12, awayShots: 9, homeSot: 7, awaySot: 4 },
    },
  ];

  const s1SuperMatches = [
    {
      id: uid('m'),
      competitionId: s1Super.id,
      phase: 'knockout',
      roundName: 'Final',
      roundOrder: 1,
      tieId: 's1_super_final',
      homePlayerId: 'p_jose',
      homePlayerName: 'Jose',
      homeClub: 'FC Barcelona',
      awayPlayerId: 'p_carlos',
      awayPlayerName: 'Carlos',
      awayClub: 'Real Madrid',
      status: 'played',
      homeScore: 3,
      awayScore: 0,
      winnerPlayerId: 'p_jose',
      events: [{ scorer: 'Raphinha', assist: 'Lewandowski', club: 'FC Barcelona' }],
      stats: { homePossession: 60, homeShots: 14, awayShots: 5, homeSot: 8, awaySot: 2 },
    },
  ];

  const s2LigaMatches = generateLeagueMatches(s2Liga.id, s2Liga.participants, 1);
  const s2CopaMatches = generateInitialCupMatches(s2Copa.id, s2Copa.participants, s2Copa.rules);

  const quickMatches = [
    {
      id: uid('m'),
      competitionId: quickComp.id,
      phase: 'knockout',
      roundName: 'Final',
      roundOrder: 2,
      tieId: 'quick_final',
      homePlayerId: 'p_carlos',
      homePlayerName: 'Carlos',
      homeClub: 'Real Madrid',
      awayPlayerId: 'p_miguel',
      awayPlayerName: 'Miguel',
      awayClub: 'Manchester City',
      status: 'played',
      homeScore: 2,
      awayScore: 0,
      winnerPlayerId: 'p_carlos',
      events: [{ scorer: 'Mbappé', assist: 'Vinícius', club: 'Real Madrid' }],
      stats: { homePossession: 49, homeShots: 10, awayShots: 10, homeSot: 6, awaySot: 3 },
    },
  ];

  return {
    players,
    seasons,
    competitions,
    matches: [
      ...s1LigaMatches,
      ...s1CopaMatches,
      ...s1SuperMatches,
      ...s2LigaMatches,
      ...s2CopaMatches,
      ...quickMatches,
    ],
  };
}

// =============================================================================
// 4. COMPONENTE PRINCIPAL
// =============================================================================

export default function App() {
  const [data, setData] = useState({
    players: [],
    seasons: [],
    competitions: [],
    matches: [],
  });
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState('connecting'); // 'connecting' | 'synced' | 'saving' | 'error'
  const isRemoteUpdateRef = useRef(false);
  const skipNextSaveRef = useRef(true);

  const [tab, setTab] = useState('competitions'); // 'competitions' | 'players' | 'ranking'
  const [selectedSeasonId, setSelectedSeasonId] = useState(null);
  const [selectedCompId, setSelectedCompId] = useState(null);

  const [showCreateSeason, setShowCreateSeason] = useState(false);
  const [showCreateQuick, setShowCreateQuick] = useState(false);
  const [activeMatch, setActiveMatch] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [toast, setToast] = useState(null);

  // Suscripción en tiempo real a Firebase Firestore (`appData/main`)
  useEffect(() => {
    if (!firestoreDocRef) {
      setSyncStatus('error');
      setLoaded(true);
      return;
    }

    const unsubscribe = onSnapshot(
      firestoreDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const remote = snapshot.data();
          isRemoteUpdateRef.current = true;
          skipNextSaveRef.current = false;
          setData({
            players: Array.isArray(remote.players) ? remote.players : [],
            seasons: Array.isArray(remote.seasons) ? remote.seasons : [],
            competitions: Array.isArray(remote.competitions) ? remote.competitions : [],
            matches: Array.isArray(remote.matches) ? remote.matches : [],
          });
          setSyncStatus('synced');
        } else {
          // Si el documento aún no existe en Firestore, revisamos caché local como respaldo
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed && Array.isArray(parsed.players)) {
                isRemoteUpdateRef.current = true;
                setData({
                  players: parsed.players || [],
                  seasons: parsed.seasons || [],
                  competitions: parsed.competitions || [],
                  matches: parsed.matches || [],
                });
              }
            }
          } catch (err) {
            console.error('Error leyendo caché local:', err);
          }
          setSyncStatus('synced');
        }
        setLoaded(true);
      },
      (err) => {
        console.error('Error en sincronización Firestore:', err);
        setSyncStatus('error');
        // Fallback seguro a localStorage
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.players)) {
              isRemoteUpdateRef.current = true;
              setData({
                players: parsed.players || [],
                seasons: parsed.seasons || [],
                competitions: parsed.competitions || [],
                matches: parsed.matches || [],
              });
            }
          }
        } catch (localErr) {
          console.error('Error leyendo fallback local:', localErr);
        }
        setLoaded(true);
      }
    );

    return () => unsubscribe();
  }, []);

  // Guardar cambios en Firestore y respaldo local automáticamente
  useEffect(() => {
    if (!loaded) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Error guardando respaldo local:', err);
    }

    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }

    if (!firestoreDocRef) {
      setSyncStatus('error');
      return;
    }

    setSyncStatus('saving');
    setDoc(firestoreDocRef, {
      ...data,
      updatedAt: Date.now(),
    })
      .then(() => {
        setSyncStatus('synced');
      })
      .catch((err) => {
        console.error('Error guardando en Firestore:', err);
        setSyncStatus('error');
      });
  }, [data, loaded]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const handleLoadSample = () => {
    setData(buildSampleData());
    setSelectedSeasonId(null);
    setSelectedCompId(null);
    setTab('competitions');
    showToast('Datos de ejemplo cargados correctamente');
  };

  // --- Operaciones CRUD ---
  const addPlayer = (name, defaultClub) => {
    const clean = name.trim();
    if (!clean) return showToast('Escribe el nombre del jugador', 'error');
    if (data.players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      return showToast('Ya existe un jugador con ese nombre', 'error');
    }
    setData((prev) => ({
      ...prev,
      players: [...prev.players, { id: uid('p'), name: clean, defaultClub: (defaultClub || '').trim() }],
    }));
    showToast(`Jugador "${clean}" añadido`);
  };

  const deletePlayer = (playerId) => {
    setData((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== playerId),
    }));
    showToast('Jugador eliminado del registro global');
  };

  const deleteSeason = (seasonId) => {
    setData((prev) => {
      const compIds = new Set(prev.competitions.filter((c) => c.seasonId === seasonId).map((c) => c.id));
      return {
        ...prev,
        seasons: prev.seasons.filter((s) => s.id !== seasonId),
        competitions: prev.competitions.filter((c) => c.seasonId !== seasonId),
        matches: prev.matches.filter((m) => !compIds.has(m.competitionId)),
      };
    });
    if (selectedSeasonId === seasonId) setSelectedSeasonId(null);
    showToast('Temporada eliminada (ya no cuenta en el ranking histórico)');
  };

  const deleteQuickComp = (compId) => {
    setData((prev) => ({
      ...prev,
      competitions: prev.competitions.filter((c) => c.id !== compId),
      matches: prev.matches.filter((m) => m.competitionId !== compId),
    }));
    if (selectedCompId === compId) setSelectedCompId(null);
    showToast('Competición eliminada (ya no cuenta en el ranking histórico)');
  };

  const handleSaveMatch = (updatedMatch) => {
    setData((prev) => {
      const nextMatches = prev.matches.map((m) => (m.id === updatedMatch.id ? updatedMatch : m));
      let nextComps = prev.competitions;

      const comp = prev.competitions.find((c) => c.id === updatedMatch.competitionId);
      if (comp) {
        const rn = (updatedMatch.roundName || '').toLowerCase();
        const isFinal =
          rn.includes('final') &&
          !rn.includes('semi') &&
          !rn.includes('cuarto') &&
          !rn.includes('octavo');

        if (isFinal) {
          const tieMatches = nextMatches.filter(
            (m) =>
              m.competitionId === comp.id &&
              (m.tieId ? m.tieId === updatedMatch.tieId : m.id === updatedMatch.id)
          );
          const champ = getTieWinner(tieMatches, comp.participants);
          if (champ) {
            nextComps = prev.competitions.map((c) =>
              c.id === comp.id
                ? {
                    ...c,
                    status: 'completed',
                    championPlayerId: champ.playerId,
                    championPlayerName: champ.playerName,
                    championClub: champ.club,
                  }
                : c
            );
            setTimeout(() => {
              showToast(`🏆 ¡${champ.club} (${champ.playerName}) es campeón de ${comp.name}!`);
            }, 50);
          }
        }
      }

      return { ...prev, matches: nextMatches, competitions: nextComps };
    });
    setActiveMatch(null);
  };

  const handleFinishLeague = (compId) => {
    const comp = data.competitions.find((c) => c.id === compId);
    if (!comp) return;
    const compMatches = data.matches.filter((m) => m.competitionId === compId);
    const standings = calculateStandings(comp.participants, compMatches, comp.rules);
    if (standings.length === 0) return;
    const champ = standings[0];
    setData((prev) => ({
      ...prev,
      competitions: prev.competitions.map((c) =>
        c.id === compId
          ? {
              ...c,
              status: 'completed',
              championPlayerId: champ.playerId,
              championPlayerName: champ.playerName,
              championClub: champ.club,
            }
          : c
      ),
    }));
    showToast(`🏆 ¡${champ.club} (${champ.playerName}) es campeón de ${comp.name}!`);
  };

  const handleGeneratePlayoffs = (compId) => {
    const comp = data.competitions.find((c) => c.id === compId);
    if (!comp) return;
    const compMatches = data.matches.filter((m) => m.competitionId === compId);
    const standings = calculateStandings(comp.participants, compMatches, comp.rules);
    const newMatches = [];

    if (comp.rules?.playoffStructure === 'solo_final' || standings.length < 4) {
      newMatches.push(
        ...generateSeriesMatches({
          competitionId: compId,
          phase: 'playoff',
          roundName: 'Playoff - Final',
          roundOrder: 100,
          tieId: `po_final_${compId}`,
          home: standings[0],
          away: standings[1],
          format: comp.rules?.playoffFinalFormat || 'partido_unico',
          neutralVenue: true,
        })
      );
    } else {
      newMatches.push(
        ...generateSeriesMatches({
          competitionId: compId,
          phase: 'playoff',
          roundName: 'Playoff - Semifinales',
          roundOrder: 99,
          tieId: `po_semi1_${compId}`,
          home: standings[0],
          away: standings[3],
          format: comp.rules?.playoffSemisFormat || 'partido_unico',
          neutralVenue: true,
        }),
        ...generateSeriesMatches({
          competitionId: compId,
          phase: 'playoff',
          roundName: 'Playoff - Semifinales',
          roundOrder: 99,
          tieId: `po_semi2_${compId}`,
          home: standings[1],
          away: standings[2],
          format: comp.rules?.playoffSemisFormat || 'partido_unico',
          neutralVenue: true,
        })
      );
    }

    setData((prev) => ({
      ...prev,
      matches: [...prev.matches, ...newMatches],
    }));
    showToast('¡Playoffs generados correctamente!');
  };

  const handleAdvanceRound = (compId, winners, nextRoundName, nextOrder) => {
    const comp = data.competitions.find((c) => c.id === compId);
    if (!comp || winners.length < 2) return;
    const isFinal = nextRoundName === 'Final';
    const isPlayoff = comp.type === 'liga';
    const format = isFinal
      ? isPlayoff
        ? comp.rules?.playoffFinalFormat || 'partido_unico'
        : comp.type === 'supercopa'
        ? comp.rules?.format || 'partido_unico'
        : comp.rules?.finalFormat || 'partido_unico'
      : comp.rules?.format || 'partido_unico';

    const newMatches = [];
    for (let i = 0; i < winners.length; i += 2) {
      const home = winners[i];
      const away = winners[i + 1];
      if (!home || !away) continue;
      newMatches.push(
        ...generateSeriesMatches({
          competitionId: compId,
          phase: isPlayoff ? 'playoff' : 'knockout',
          roundName: isPlayoff ? `Playoff - ${nextRoundName}` : nextRoundName,
          roundOrder: nextOrder,
          tieId: `${comp.type}_r${nextOrder}_${i}`,
          home,
          away,
          format,
          neutralVenue: true,
        })
      );
    }

    setData((prev) => ({
      ...prev,
      matches: [...prev.matches, ...newMatches],
    }));
    showToast(`¡${nextRoundName} generada correctamente!`);
  };

  const handleGenerateSupercopa = (seasonId) => {
    const seasonComps = data.competitions.filter((c) => c.seasonId === seasonId);
    const liga = seasonComps.find((c) => c.type === 'liga');
    const copa = seasonComps.find((c) => c.type === 'copa');
    const supercopa = seasonComps.find((c) => c.type === 'supercopa');
    if (!liga || !copa || !supercopa) return;

    const ligaMatches = data.matches.filter((m) => m.competitionId === liga.id);
    const copaMatches = data.matches.filter((m) => m.competitionId === copa.id);
    const standings = calculateStandings(liga.participants, ligaMatches, liga.rules);

    const ligaWinner =
      liga.championPlayerId
        ? liga.participants.find((p) => p.playerId === liga.championPlayerId) || standings[0]
        : standings[0];
    const ligaRunnerUp = standings.find((p) => p.playerId !== ligaWinner?.playerId) || standings[1];

    const copaFinalPair = getFinalistPair(copaMatches, copa.participants);
    const copaWinner = copa.championPlayerId
      ? copa.participants.find((p) => p.playerId === copa.championPlayerId) || copaFinalPair?.winner
      : copaFinalPair?.winner;
    const copaRunnerUp = copaFinalPair?.runnerUp;

    if (!ligaWinner || !copaWinner) {
      return showToast('Finaliza primero la Liga y la Copa para generar la Supercopa', 'error');
    }

    const newMatches = [];
    if (supercopa.rules?.supercopaStructure === 'final_four' && supercopa.participants.length >= 4) {
      // Construir 4 únicos si hay duplicados
      const pool = [ligaWinner, ligaRunnerUp, copaWinner, copaRunnerUp].filter(Boolean);
      const unique = [];
      const used = new Set();
      for (const p of [...pool, ...standings]) {
        if (p && !used.has(p.playerId)) {
          unique.push(p);
          used.add(p.playerId);
        }
        if (unique.length === 4) break;
      }
      newMatches.push(
        ...generateSeriesMatches({
          competitionId: supercopa.id,
          phase: 'knockout',
          roundName: 'Semifinales',
          roundOrder: 1,
          tieId: `sc_semi1_${supercopa.id}`,
          home: unique[0],
          away: unique[3],
          format: supercopa.rules?.format || 'partido_unico',
          neutralVenue: true,
        }),
        ...generateSeriesMatches({
          competitionId: supercopa.id,
          phase: 'knockout',
          roundName: 'Semifinales',
          roundOrder: 1,
          tieId: `sc_semi2_${supercopa.id}`,
          home: unique[1],
          away: unique[2],
          format: supercopa.rules?.format || 'partido_unico',
          neutralVenue: true,
        })
      );
    } else {
      const rival = copaWinner.playerId === ligaWinner.playerId ? ligaRunnerUp : copaWinner;
      newMatches.push(
        ...generateSeriesMatches({
          competitionId: supercopa.id,
          phase: 'knockout',
          roundName: 'Final',
          roundOrder: 2,
          tieId: `sc_final_${supercopa.id}`,
          home: ligaWinner,
          away: rival,
          format: supercopa.rules?.format || 'partido_unico',
          neutralVenue: true,
        })
      );
    }

    setData((prev) => ({
      ...prev,
      competitions: prev.competitions.map((c) =>
        c.id === supercopa.id ? { ...c, status: 'active' } : c
      ),
      matches: [...prev.matches, ...newMatches],
    }));
    showToast('¡Supercopa generada con los clasificados!');
  };

  // --- Ranking Histórico (calculado en vivo desde datos activos) ---
  const historicalRanking = useMemo(() => {
    const map = {};
    data.players.forEach((p) => {
      map[p.id] = {
        playerId: p.id,
        playerName: p.name,
        totalTitles: 0,
        ligas: 0,
        copas: 0,
        supercopas: 0,
        tripletes: 0,
        pj: 0,
        wins: 0,
        goals: 0,
      };
    });

    // Títulos por competición
    data.competitions.forEach((c) => {
      if (c.status === 'completed' && c.championPlayerId && map[c.championPlayerId]) {
        map[c.championPlayerId].totalTitles += 1;
        if (c.type === 'liga') map[c.championPlayerId].ligas += 1;
        if (c.type === 'copa') map[c.championPlayerId].copas += 1;
        if (c.type === 'supercopa') map[c.championPlayerId].supercopas += 1;
      }
    });

    // Tripletes (solo dentro de una misma Temporada)
    data.seasons.forEach((s) => {
      const sc = data.competitions.filter((c) => c.seasonId === s.id);
      const l = sc.find((c) => c.type === 'liga');
      const k = sc.find((c) => c.type === 'copa');
      const sp = sc.find((c) => c.type === 'supercopa');
      if (
        l?.status === 'completed' &&
        k?.status === 'completed' &&
        sp?.status === 'completed' &&
        l.championPlayerId &&
        l.championPlayerId === k.championPlayerId &&
        l.championPlayerId === sp.championPlayerId &&
        map[l.championPlayerId]
      ) {
        map[l.championPlayerId].tripletes += 1;
      }
    });

    // Partidos, victorias y goles
    data.matches
      .filter((m) => m.status === 'played' && m.homePlayerId !== '__BYE__' && m.awayPlayerId !== '__BYE__')
      .forEach((m) => {
        const hs = Number(m.homeScore ?? 0);
        const as = Number(m.awayScore ?? 0);
        if (map[m.homePlayerId]) {
          map[m.homePlayerId].pj += 1;
          map[m.homePlayerId].goals += hs;
          if (hs > as || m.winnerPlayerId === m.homePlayerId) map[m.homePlayerId].wins += 1;
        }
        if (map[m.awayPlayerId]) {
          map[m.awayPlayerId].pj += 1;
          map[m.awayPlayerId].goals += as;
          if (as > hs || m.winnerPlayerId === m.awayPlayerId) map[m.awayPlayerId].wins += 1;
        }
      });

    return Object.values(map).sort(
      (a, b) =>
        b.totalTitles - a.totalTitles ||
        b.tripletes - a.tripletes ||
        b.ligas - a.ligas ||
        b.wins - a.wins ||
        b.goals - a.goals
    );
  }, [data]);

  const selectedSeason = data.seasons.find((s) => s.id === selectedSeasonId) || null;
  const selectedComp = data.competitions.find((c) => c.id === selectedCompId) || null;
  const quickComps = useMemo(
    () =>
      data.competitions
        .filter((c) => !c.seasonId)
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)),
    [data.competitions]
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] flex flex-col font-sans">
      {/* BARRA SUPERIOR BLANCO Y NEGRO */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5E5E5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setTab('competitions');
                setSelectedSeasonId(null);
                setSelectedCompId(null);
              }}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center shadow-sm">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-black tracking-tight text-[#0A0A0A] leading-none">
                  eFootball Manager
                </h1>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 mt-0.5">
                  Torneos & Estadísticas
                </p>
              </div>
            </button>

            {/* Indicador discreto de sincronización en tiempo real */}
            <div
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-wide ${
                syncStatus === 'synced'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : syncStatus === 'saving'
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : syncStatus === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-500'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-500'
                    : syncStatus === 'saving'
                    ? 'bg-amber-500 animate-pulse'
                    : syncStatus === 'error'
                    ? 'bg-red-500'
                    : 'bg-neutral-400 animate-pulse'
                }`}
              />
              {syncStatus === 'synced'
                ? 'Conectado en tiempo real'
                : syncStatus === 'saving'
                ? 'Guardando...'
                : syncStatus === 'error'
                ? 'Sin conexión (local)'
                : 'Conectando...'}
            </div>
          </div>
          </div>
      </header>

      {/* NAVEGACIÓN PRINCIPAL */}
      <nav className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => {
              setTab('competitions');
              setSelectedSeasonId(null);
              setSelectedCompId(null);
            }}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              tab === 'competitions'
                ? 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent text-neutral-500 hover:text-[#0A0A0A]'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Competiciones
          </button>

          <button
            onClick={() => setTab('players')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              tab === 'players'
                ? 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent text-neutral-500 hover:text-[#0A0A0A]'
            }`}
          >
            <Users className="w-4 h-4" />
            Jugadores
          </button>

          <button
            onClick={() => setTab('stats')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
              tab === 'stats'
                ? 'border-[#0A0A0A] text-[#0A0A0A]'
                : 'border-transparent text-neutral-500 hover:text-[#0A0A0A]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Estadísticas
          </button>
        </div>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {tab === 'competitions' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-black tracking-tight text-[#0A0A0A]">
                Torneos y Temporadas
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowCreateSeason(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Nueva temporada
                </button>
                <button
                  onClick={() => setShowCreateQuick(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E5] text-[#0A0A0A] text-xs font-bold hover:border-[#0A0A0A] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Torneo rápido
                </button>
                <button
                  onClick={handleLoadSample}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 text-neutral-700 text-xs font-bold hover:bg-neutral-200 transition-colors"
                >
                  Cargar ejemplo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(data?.seasons || []).map((season) => (
                <div
                  key={season.id}
                  onClick={() => setSelectedSeasonId(season.id)}
                  className="bg-white border border-[#E5E5E5] rounded-2xl p-4 cursor-pointer hover:border-[#0A0A0A] transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0A0A0A]">
                      {season.name || 'Temporada'}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {data.competitions.filter((c) => c.seasonId === season.id).length} competiciones
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSeason(season.id);
                      }}
                      className="text-xs font-bold text-red-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>
                </div>
              ))}

              {quickComps.map((comp) => (
                <div
                  key={comp.id}
                  onClick={() => setSelectedCompId(comp.id)}
                  className="bg-white border border-[#E5E5E5] rounded-2xl p-4 cursor-pointer hover:border-[#0A0A0A] transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0A0A0A]">
                      {comp.name || 'Torneo rápido'}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5 capitalize">
                      {comp.type || 'competición'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteQuickComp(comp.id);
                      }}
                      className="text-xs font-bold text-red-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  </div>
                </div>
              ))}
            </div>

            {(!data?.seasons?.length && !quickComps.length) && (
              <div className="bg-white border border-dashed border-neutral-300 rounded-2xl p-8 text-center">
                <Trophy className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-neutral-700">
                  No hay competiciones cargadas todavía
                </p>
                <p className="text-xs text-neutral-500 mt-1">
                  Pulsa «Cargar ejemplo», «Nueva temporada» o «Torneo rápido» para empezar.
                </p>
              </div>
            )}
          </div>
        )}

        {tab === 'players' && (
          <PlayersView
            players={data?.players || []}
            onAdd={addPlayer}
            onDelete={deletePlayer}
          />
        )}

        {tab === 'stats' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6">
              <h2 className="text-lg font-black tracking-tight text-[#0A0A0A] mb-4">
                Resumen de Estadísticas
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5]">
                  <p className="text-xs font-semibold text-neutral-500">Jugadores</p>
                  <p className="text-2xl font-black text-[#0A0A0A] mt-1">
                    {(data?.players || []).length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5]">
                  <p className="text-xs font-semibold text-neutral-500">Temporadas</p>
                  <p className="text-2xl font-black text-[#0A0A0A] mt-1">
                    {(data?.seasons || []).length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5]">
                  <p className="text-xs font-semibold text-neutral-500">Competiciones</p>
                  <p className="text-2xl font-black text-[#0A0A0A] mt-1">
                    {(data?.competitions || []).length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5]">
                  <p className="text-xs font-semibold text-neutral-500">Partidos</p>
                  <p className="text-2xl font-black text-[#0A0A0A] mt-1">
                    {(data?.matches || []).length}
                  </p>
                </div>
              </div>
            </div>

            {historicalRanking.length > 0 && (
              <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 overflow-x-auto">
                <h3 className="text-base font-black tracking-tight text-[#0A0A0A] mb-3">
                  Ranking Histórico
                </h3>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-neutral-500">
                      <th className="py-2 pr-4 font-bold">Jugador</th>
                      <th className="py-2 px-2 font-bold text-center">Títulos</th>
                      <th className="py-2 px-2 font-bold text-center">Ligas</th>
                      <th className="py-2 px-2 font-bold text-center">Copas</th>
                      <th className="py-2 px-2 font-bold text-center">Supercopas</th>
                      <th className="py-2 px-2 font-bold text-center">PJ</th>
                      <th className="py-2 px-2 font-bold text-center">Victorias</th>
                      <th className="py-2 pl-2 font-bold text-center">Goles</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historicalRanking.map((r) => (
                      <tr key={r.playerId} className="border-b border-neutral-100 last:border-0">
                        <td className="py-2.5 pr-4 font-bold text-[#0A0A0A]">{r.playerName}</td>
                        <td className="py-2.5 px-2 text-center font-black">{r.totalTitles}</td>
                        <td className="py-2.5 px-2 text-center">{r.ligas}</td>
                        <td className="py-2.5 px-2 text-center">{r.copas}</td>
                        <td className="py-2.5 px-2 text-center">{r.supercopas}</td>
                        <td className="py-2.5 px-2 text-center">{r.pj}</td>
                        <td className="py-2.5 px-2 text-center">{r.wins}</td>
                        <td className="py-2.5 pl-2 text-center">{r.goals}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-[#0A0A0A] text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 5. VISTA: JUGADORES GLOBALES
// =============================================================================

function PlayersView({ players, onAdd, onDelete }) {
  const [name, setName] = useState('');
  const [club, setClub] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(name, club);
    setName('');
    setClub('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A0A0A]">
          Jugadores globales
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          Todos los amigos registrados aquí quedan guardados para participar en cualquier temporada o torneo rápido.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl border border-[#E5E5E5] bg-white grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-bold text-neutral-600 mb-1.5">Nombre del jugador</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Jose"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-sm outline-none focus:ring-2 focus:ring-[#0A0A0A]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-neutral-600 mb-1.5">
            Equipo habitual (opcional)
          </label>
          <input
            type="text"
            list="efootball-clubs-list"
            value={club}
            onChange={(e) => setClub(e.target.value)}
            placeholder="Ej: Girona, Real Betis, Barça..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-sm outline-none focus:ring-2 focus:ring-[#0A0A0A]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          Añadir jugador
        </button>
      </form>

      {players.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-[#D4D4D4] bg-white text-center text-sm text-neutral-500">
          Todavía no hay jugadores registrados.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {players.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl border border-[#E5E5E5] bg-white flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#0A0A0A] text-white font-black text-sm flex items-center justify-center shrink-0">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black text-[#0A0A0A] truncate">{p.name}</p>
                  <p className="text-xs text-neutral-500 truncate">
                    {p.defaultClub || 'Sin equipo habitual'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onDelete(p)}
                className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition"
                title="Eliminar jugador"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 6. VISTA: RANKING HISTÓRICO
// =============================================================================

function RankingView({ ranking }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A0A0A]">
          Ranking Histórico
        </h2>
        <p className="text-sm text-neutral-500 mt-1">
          Palmarés acumulado por nombre de jugador en todas las temporadas y competiciones activas.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0A0A0A] text-white text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Jugador</th>
                <th className="py-3 px-3 text-center">Títulos</th>
                <th className="py-3 px-3 text-center">Ligas</th>
                <th className="py-3 px-3 text-center">Copas</th>
                <th className="py-3 px-3 text-center">Supercopas</th>
                <th className="py-3 px-3 text-center">Tripletes</th>
                <th className="py-3 px-3 text-center">PJ</th>
                <th className="py-3 px-3 text-center">PG</th>
                <th className="py-3 px-3 text-center">Goles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {ranking.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-neutral-500">
                    Añade jugadores y disputa competiciones para ver el ranking histórico.
                  </td>
                </tr>
              ) : (
                ranking.map((r, i) => (
                  <tr key={r.playerId} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-black text-neutral-400">{i + 1}</td>
                    <td className="py-3 px-4 font-black text-[#0A0A0A]">{r.playerName}</td>
                    <td className="py-3 px-3 text-center font-black text-[#0A0A0A]">{r.totalTitles}</td>
                    <td className="py-3 px-3 text-center font-semibold">{r.ligas}</td>
                    <td className="py-3 px-3 text-center font-semibold">{r.copas}</td>
                    <td className="py-3 px-3 text-center font-semibold">{r.supercopas}</td>
                    <td className="py-3 px-3 text-center font-black text-amber-600">{r.tripletes}</td>
                    <td className="py-3 px-3 text-center text-neutral-600">{r.pj}</td>
                    <td className="py-3 px-3 text-center text-neutral-600">{r.wins}</td>
                    <td className="py-3 px-3 text-center text-neutral-600">{r.goals}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 7. VISTA: TEMPORADA
// =============================================================================

function SeasonView({
  season,
  competitions,
  matches,
  onBack,
  onSelectComp,
  onDeleteSeason,
  onGenerateSupercopa,
}) {
  const liga = competitions.find((c) => c.type === 'liga');
  const copa = competitions.find((c) => c.type === 'copa');
  const supercopa = competitions.find((c) => c.type === 'supercopa');

  const seasonCompIds = new Set(competitions.map((c) => c.id));
  const seasonMatches = matches.filter((m) => seasonCompIds.has(m.competitionId));
  const stats = useMemo(
    () => computeCompetitionStats(season.participants, seasonMatches),
    [season.participants, seasonMatches]
  );

  const canGenerateSupercopa =
    supercopa &&
    supercopa.status === 'pending' &&
    liga?.status === 'completed' &&
    copa?.status === 'completed';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Mis competiciones
        </button>
        <button
          onClick={onDeleteSeason}
          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Eliminar temporada
        </button>
      </div>

      <div className="p-6 rounded-2xl bg-[#0A0A0A] text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Temporada Completa
          </span>
          <h2 className="text-3xl font-black tracking-tight mt-0.5">{season.name}</h2>
          <p className="text-xs text-neutral-300 mt-1">
            {season.participants.map((p) => `${p.playerName} (${p.club})`).join(' · ')}
          </p>
        </div>
        {canGenerateSupercopa && (
          <button
            onClick={onGenerateSupercopa}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0A0A0A] text-xs font-black flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Generar Supercopa
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {competitions.map((c) => {
          const theme = COMPETITION_THEMES[c.themeId] || COMPETITION_THEMES.champions;
          return (
            <div
              key={c.id}
              onClick={() => onSelectComp(c.id)}
              className="rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden cursor-pointer hover:border-[#0A0A0A] transition flex flex-col"
            >
              <div
                className="p-5 text-white flex items-center gap-3"
                style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}
              >
                <ThemeLogo themeId={c.themeId} size={42} />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-80 block">
                    {c.type}
                  </span>
                  <h3
                    className="text-lg font-black truncate"
                    style={{ fontFamily: theme.fontFamily }}
                  >
                    {c.name}
                  </h3>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="text-xs font-bold text-[#0A0A0A]">
                  {c.status === 'completed'
                    ? `🏆 ${c.championClub} (${c.championPlayerName})`
                    : c.status === 'pending'
                    ? 'Esperando clasificados'
                    : 'En juego'}
                </span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Estadísticas globales de la temporada */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E5E5]">
          <h3 className="text-sm font-black text-[#0A0A0A]">Estadísticas globales de {season.name}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 text-neutral-500 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-4">Equipo (Jugador)</th>
                <th className="py-2.5 px-3 text-center">PJ</th>
                <th className="py-2.5 px-3 text-center">GF/p</th>
                <th className="py-2.5 px-3 text-center">GC/p</th>
                <th className="py-2.5 px-3 text-center">P. Cero</th>
                <th className="py-2.5 px-3 text-center">Posesión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {stats.teams.map((t) => (
                <tr key={t.playerId}>
                  <td className="py-2.5 px-4 font-bold text-[#0A0A0A]">
                    {t.club} <span className="font-normal text-neutral-500">({t.playerName})</span>
                  </td>
                  <td className="py-2.5 px-3 text-center">{t.pj}</td>
                  <td className="py-2.5 px-3 text-center font-semibold">{t.gfPerGame}</td>
                  <td className="py-2.5 px-3 text-center">{t.gcPerGame}</td>
                  <td className="py-2.5 px-3 text-center">{t.cs}</td>
                  <td className="py-2.5 px-3 text-center">{t.avgPoss === '—' ? '—' : `${t.avgPoss}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// 8. VISTA: COMPETICIÓN INDIVIDUAL (LIGA, COPA, SUPERCOPA)
// =============================================================================

function CompetitionView({
  comp,
  matches,
  seasonComps,
  onBack,
  onOpenMatch,
  onFinishLeague,
  onGeneratePlayoffs,
  onAdvanceRound,
  onGenerateSupercopa,
}) {
  const [subTab, setSubTab] = useState(comp.type === 'liga' ? 'standings' : 'matches');
  const theme = COMPETITION_THEMES[comp.themeId] || COMPETITION_THEMES.champions;

  const leagueMatches = useMemo(() => matches.filter((m) => m.phase === 'league'), [matches]);
  const knockoutMatches = useMemo(() => matches.filter((m) => m.phase !== 'league'), [matches]);
  const standings = useMemo(
    () => calculateStandings(comp.participants, leagueMatches, comp.rules),
    [comp.participants, leagueMatches, comp.rules]
  );
  const stats = useMemo(
    () => computeCompetitionStats(comp.participants, matches),
    [comp.participants, matches]
  );

  const groupedRounds = useMemo(() => {
    const groups = {};
    matches.forEach((m) => {
      if (!groups[m.roundName]) groups[m.roundName] = [];
      groups[m.roundName].push(m);
    });
    return Object.entries(groups).sort(
      (a, b) => (a[1][0]?.roundOrder || 0) - (b[1][0]?.roundOrder || 0)
    );
  }, [matches]);

  const allLeaguePlayed = leagueMatches.length > 0 && leagueMatches.every((m) => m.status === 'played');

  const knockoutProgress = useMemo(() => {
    if (knockoutMatches.length === 0) return null;
    const maxOrder = Math.max(...knockoutMatches.map((m) => Math.floor(m.roundOrder || 1)));
    const current = knockoutMatches.filter((m) => Math.floor(m.roundOrder || 1) === maxOrder);
    const isFinalRound = current.some((m) => {
      const rn = (m.roundName || '').toLowerCase();
      return rn.includes('final') && !rn.includes('semi') && !rn.includes('cuarto') && !rn.includes('octavo');
    });
    if (isFinalRound) return null;

    const tieMap = {};
    current.forEach((m) => {
      const tid = m.tieId || m.id;
      if (!tieMap[tid]) tieMap[tid] = [];
      tieMap[tid].push(m);
    });
    const ties = Object.values(tieMap);
    const winners = ties.map((tm) => getTieWinner(tm, comp.participants));
    const ready = ties.length >= 2 && winners.every(Boolean);
    return {
      ready,
      nextRoundName: getRoundNameByCount(winners.length),
      nextOrder: maxOrder + 1,
      winners: winners.filter(Boolean),
    };
  }, [knockoutMatches, comp.participants]);

  const champion =
    comp.status === 'completed' && comp.championPlayerName
      ? { club: comp.championClub, playerName: comp.championPlayerName }
      : null;

  const canGenSuper =
    comp.type === 'supercopa' &&
    comp.status === 'pending' &&
    seasonComps.find((c) => c.type === 'liga')?.status === 'completed' &&
    seasonComps.find((c) => c.type === 'copa')?.status === 'completed';

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-[#0A0A0A]"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver
      </button>

      {/* Cabecera con estética real de la competición */}
      <div
        className="p-6 sm:p-8 rounded-2xl text-white shadow-sm"
        style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ThemeLogo themeId={comp.themeId} size={56} />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest opacity-80">
                {theme.name} · {comp.type}
              </p>
              <h2
                className="text-2xl sm:text-4xl font-black tracking-tight mt-0.5"
                style={{ fontFamily: theme.fontFamily }}
              >
                {comp.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {comp.status === 'completed' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider">
                    Finalizada
                  </span>
                )}
                {comp.rules?.tieBreaker === 'h2h' && comp.type === 'liga' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
                    Desempate: Enfrentamiento directo
                  </span>
                )}
                {comp.rules?.playoffs && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
                    Playoffs ({comp.rules.playoffStructure === 'semis_final' ? 'Semis + Final' : 'Solo Final'})
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Banner de Campeón */}
      {champion && (
        <div className="p-5 rounded-2xl border border-amber-300 bg-amber-50 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0A0A0A] text-amber-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-800">
                Competición Finalizada · Campeón Oficial
              </p>
              <h3 className="text-xl font-black text-[#0A0A0A]">
                {champion.club}{' '}
                <span className="text-neutral-600 font-semibold text-base">
                  ({champion.playerName})
                </span>
              </h3>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#0A0A0A] text-white text-xs font-bold">
            Ranking histórico actualizado
          </span>
        </div>
      )}

      {/* Botones de progresión */}
      {comp.type === 'liga' && !comp.rules?.playoffs && comp.status !== 'completed' && (
        <div className="p-4 rounded-2xl border border-[#E5E5E5] bg-white flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-neutral-600">
            {allLeaguePlayed
              ? 'Todos los partidos de liga están disputados. Ya puedes proclamar al campeón.'
              : `Completa todos los partidos para terminar la liga (${leagueMatches.filter((m) => m.status === 'played').length}/${leagueMatches.length} jugados).`}
          </p>
          <button
            onClick={onFinishLeague}
            disabled={!allLeaguePlayed}
            className="px-4 py-2 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition"
          >
            Terminar Liga y nombrar campeón
          </button>
        </div>
      )}

      {comp.type === 'liga' && comp.rules?.playoffs && knockoutMatches.length === 0 && (
        <div className="p-4 rounded-2xl border border-[#E5E5E5] bg-white flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-neutral-600">
            {allLeaguePlayed
              ? 'Fase regular terminada. Ya puedes generar los emparejamientos de Playoffs.'
              : `Completa la fase regular para ir a Playoffs (${leagueMatches.filter((m) => m.status === 'played').length}/${leagueMatches.length} jugados).`}
          </p>
          <button
            onClick={onGeneratePlayoffs}
            disabled={!allLeaguePlayed}
            className="px-4 py-2 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition"
          >
            Ir a Playoffs
          </button>
        </div>
      )}

      {knockoutProgress && knockoutProgress.ready && comp.status !== 'completed' && (
        <div className="p-4 rounded-2xl bg-[#0A0A0A] text-white flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold">
            Todos los enfrentamientos de la ronda actual están decididos.
          </p>
          <button
            onClick={() =>
              onAdvanceRound(
                knockoutProgress.winners,
                knockoutProgress.nextRoundName,
                knockoutProgress.nextOrder
              )
            }
            className="px-4 py-2 rounded-xl bg-white text-[#0A0A0A] hover:bg-neutral-100 text-xs font-black transition"
          >
            {knockoutProgress.nextRoundName === 'Final'
              ? 'Pasar a la Final'
              : `Pasar a la siguiente ronda (${knockoutProgress.nextRoundName})`}
          </button>
        </div>
      )}

      {canGenSuper && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-amber-900">
            Liga y Copa finalizadas. Ya puedes generar los cruces de la Supercopa.
          </p>
          <button
            onClick={onGenerateSupercopa}
            className="px-4 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-bold"
          >
            Generar Supercopa
          </button>
        </div>
      )}

      {/* Pestañas internas */}
      <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-2">
        {comp.type === 'liga' && (
          <button
            onClick={() => setSubTab('standings')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              subTab === 'standings' ? 'bg-[#0A0A0A] text-white' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Clasificación
          </button>
        )}
        <button
          onClick={() => setSubTab('matches')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
            subTab === 'matches' ? 'bg-[#0A0A0A] text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Calendario / Cruces ({matches.length})
        </button>
        <button
          onClick={() => setSubTab('stats')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
            subTab === 'stats' ? 'bg-[#0A0A0A] text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Estadísticas
        </button>
      </div>

      {/* Clasificación */}
      {subTab === 'standings' && comp.type === 'liga' && (
        <div className="rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-[11px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Equipo (Jugador)</th>
                  <th className="py-3 px-2.5 text-center">PJ</th>
                  <th className="py-3 px-2.5 text-center">PG</th>
                  <th className="py-3 px-2.5 text-center">PE</th>
                  <th className="py-3 px-2.5 text-center">PP</th>
                  <th className="py-3 px-2.5 text-center">GF</th>
                  <th className="py-3 px-2.5 text-center">GC</th>
                  <th className="py-3 px-2.5 text-center">DG</th>
                  <th className="py-3 px-4 text-center">PTS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {standings.map((r, i) => (
                  <tr key={r.playerId} className={i === 0 ? 'bg-amber-50/50' : ''}>
                    <td className="py-3 px-4 font-black text-neutral-400">{i + 1}</td>
                    <td className="py-3 px-4 font-bold text-[#0A0A0A]">
                      {r.club}{' '}
                      <span className="font-normal text-neutral-500 text-xs">({r.playerName})</span>
                    </td>
                    <td className="py-3 px-2.5 text-center">{r.pj}</td>
                    <td className="py-3 px-2.5 text-center">{r.pg}</td>
                    <td className="py-3 px-2.5 text-center">{r.pe}</td>
                    <td className="py-3 px-2.5 text-center">{r.pp}</td>
                    <td className="py-3 px-2.5 text-center">{r.gf}</td>
                    <td className="py-3 px-2.5 text-center">{r.gc}</td>
                    <td className="py-3 px-2.5 text-center font-semibold">
                      {r.dg > 0 ? `+${r.dg}` : r.dg}
                    </td>
                    <td className="py-3 px-4 text-center font-black text-[#0A0A0A]">{r.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Partidos / Cruces */}
      {subTab === 'matches' && (
        <div className="space-y-5">
          {groupedRounds.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-[#D4D4D4] bg-white text-center text-sm text-neutral-500">
              Aún no hay partidos generados en esta competición.
            </div>
          ) : (
            groupedRounds.map(([roundName, rMatches]) => (
              <div key={roundName} className="space-y-2.5">
                <h4 className="text-xs font-black uppercase tracking-widest text-neutral-500">
                  {roundName}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rMatches.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => m.homePlayerId !== '__BYE__' && m.awayPlayerId !== '__BYE__' && onOpenMatch(m)}
                      className="p-4 rounded-2xl border border-[#E5E5E5] bg-white hover:border-[#0A0A0A] cursor-pointer transition flex items-center justify-between gap-3"
                    >
                      <div className="flex-1 text-right min-w-0">
                        <p className="text-sm font-black text-[#0A0A0A] truncate">{m.homeClub}</p>
                        <p className="text-[11px] text-neutral-500 truncate">{m.homePlayerName}</p>
                      </div>
                      <div className="px-3.5 py-1.5 rounded-xl bg-[#0A0A0A] text-white font-black text-sm min-w-[74px] text-center">
                        {m.status === 'played' ? `${m.homeScore} - ${m.awayScore}` : 'VS'}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-sm font-black text-[#0A0A0A] truncate">{m.awayClub}</p>
                        <p className="text-[11px] text-neutral-500 truncate">{m.awayPlayerName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Estadísticas Avanzadas */}
      {subTab === 'stats' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5E5E5]">
              <h4 className="text-sm font-black text-[#0A0A0A]">Medias avanzadas por partido</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-neutral-50 uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="py-2.5 px-4">Equipo (Jugador)</th>
                    <th className="py-2.5 px-2.5 text-center">PJ</th>
                    <th className="py-2.5 px-2.5 text-center">GF/p</th>
                    <th className="py-2.5 px-2.5 text-center">GC/p</th>
                    <th className="py-2.5 px-2.5 text-center">P. Cero</th>
                    <th className="py-2.5 px-2.5 text-center">Posesión</th>
                    <th className="py-2.5 px-2.5 text-center">Tiros (H/R)</th>
                    <th className="py-2.5 px-2.5 text-center">A puerta (H/R)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {stats.teams.map((t) => (
                    <tr key={t.playerId}>
                      <td className="py-2.5 px-4 font-bold text-[#0A0A0A]">
                        {t.club} <span className="font-normal text-neutral-500">({t.playerName})</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-center">{t.pj}</td>
                      <td className="py-2.5 px-2.5 text-center font-semibold">{t.gfPerGame}</td>
                      <td className="py-2.5 px-2.5 text-center">{t.gcPerGame}</td>
                      <td className="py-2.5 px-2.5 text-center">{t.cs}</td>
                      <td className="py-2.5 px-2.5 text-center">
                        {t.avgPoss === '—' ? '—' : `${t.avgPoss}%`}
                      </td>
                      <td className="py-2.5 px-2.5 text-center">
                        {t.shotsForPG === '—' ? '—' : `${t.shotsForPG} / ${t.shotsAgPG}`}
                      </td>
                      <td className="py-2.5 px-2.5 text-center">
                        {t.sotForPG === '—' ? '—' : `${t.sotForPG} / ${t.sotAgPG}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-[#E5E5E5] bg-white">
              <h4 className="text-sm font-black text-[#0A0A0A] mb-3">Máximos Goleadores (Pichichi)</h4>
              {stats.topScorers.length === 0 ? (
                <p className="text-xs text-neutral-500">Registra goleadores en el acta de cada partido.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {stats.topScorers.map((s, i) => (
                    <li key={s.name} className="flex items-center justify-between">
                      <span>
                        <strong className="text-neutral-400 mr-2">{i + 1}.</strong>
                        {s.name}
                      </span>
                      <span className="font-black bg-neutral-100 px-2 py-0.5 rounded-full">
                        {s.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-5 rounded-2xl border border-[#E5E5E5] bg-white">
              <h4 className="text-sm font-black text-[#0A0A0A] mb-3">Máximos Asistidores</h4>
              {stats.topAssists.length === 0 ? (
                <p className="text-xs text-neutral-500">Registra asistentes en el acta de cada partido.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {stats.topAssists.map((a, i) => (
                    <li key={a.name} className="flex items-center justify-between">
                      <span>
                        <strong className="text-neutral-400 mr-2">{i + 1}.</strong>
                        {a.name}
                      </span>
                      <span className="font-black bg-neutral-100 px-2 py-0.5 rounded-full">
                        {a.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 9. MODAL: CREAR TEMPORADA COMPLETA (LIGA + COPA + SUPERCOPA)
// =============================================================================

function CreateSeasonModal({ players, nextNumber, onClose, onCreated, showToast }) {
  const [selected, setSelected] = useState([]);
  const [ligaTheme, setLigaTheme] = useState('laliga');
  const [copaTheme, setCopaTheme] = useState('copa');
  const [superTheme, setSuperTheme] = useState('champions');

  const [ligaLegs, setLigaLegs] = useState(1);
  const [tieBreaker, setTieBreaker] = useState('h2h');
  const [playoffs, setPlayoffs] = useState(false);
  const [playoffStructure, setPlayoffStructure] = useState('semis_final');
  const [playoffSemisFormat, setPlayoffSemisFormat] = useState('partido_unico');
  const [playoffFinalFormat, setPlayoffFinalFormat] = useState('partido_unico');

  const [copaFormat, setCopaFormat] = useState('partido_unico');
  const [copaFinalFormat, setCopaFinalFormat] = useState('partido_unico');
  const [copaTieRule, setCopaTieRule] = useState('extra_pens');

  const [superStructure, setSuperStructure] = useState('solo_final');
  const [superFormat, setSuperFormat] = useState('partido_unico');

  const toggle = (p) => {
    setSelected((prev) =>
      prev.some((x) => x.playerId === p.id)
        ? prev.filter((x) => x.playerId !== p.id)
        : [...prev, { playerId: p.id, playerName: p.name, club: p.defaultClub || '' }]
    );
  };

  const updateClub = (playerId, club) => {
    setSelected((prev) => prev.map((x) => (x.playerId === playerId ? { ...x, club } : x)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selected.length < 2) return showToast('Selecciona al menos 2 jugadores', 'error');
    const cleaned = selected.map((x) => ({ ...x, club: (x.club || '').trim() }));
    if (cleaned.some((x) => !x.club)) {
      return showToast('Escribe el equipo de todos los participantes', 'error');
    }
    const seen = new Set();
    for (const x of cleaned) {
      const k = x.club.toLowerCase();
      if (seen.has(k)) {
        return showToast(`El equipo "${x.club}" está repetido.`, 'error');
      }
      seen.add(k);
    }

    const seasonId = uid('season');
    const now = Date.now();
    const newSeason = {
      id: seasonId,
      number: nextNumber,
      name: `Temporada ${nextNumber}`,
      createdAt: now,
      participants: cleaned,
    };

    const ligaId = uid('comp');
    const copaId = uid('comp');
    const superId = uid('comp');

    const liga = {
      id: ligaId,
      seasonId,
      type: 'liga',
      name: `Liga T${nextNumber}`,
      themeId: ligaTheme,
      status: 'active',
      createdAt: now,
      participants: cleaned,
      rules: {
        legs: Number(ligaLegs),
        pointsWin: 3,
        pointsDraw: 1,
        tieBreaker,
        playoffs,
        playoffStructure,
        playoffSemisFormat,
        playoffFinalFormat,
      },
    };

    const copa = {
      id: copaId,
      seasonId,
      type: 'copa',
      name: `Copa T${nextNumber}`,
      themeId: copaTheme,
      status: 'active',
      createdAt: now + 1,
      participants: cleaned,
      rules: {
        format: copaFormat,
        finalFormat: copaFinalFormat,
        tieRule: copaTieRule,
      },
    };

    const supercopa = {
      id: superId,
      seasonId,
      type: 'supercopa',
      name: `Supercopa T${nextNumber}`,
      themeId: superTheme,
      status: 'pending',
      createdAt: now + 2,
      participants: cleaned,
      rules: {
        supercopaStructure: superStructure,
        format: superFormat,
        tieRule: 'extra_pens',
      },
    };

    const ligaMatches = generateLeagueMatches(ligaId, cleaned, Number(ligaLegs));
    const copaMatches = generateInitialCupMatches(copaId, cleaned, copa.rules);

    onCreated(newSeason, [liga, copa, supercopa], [...ligaMatches, ...copaMatches]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E5E5E5] max-w-2xl w-full p-6 shadow-xl space-y-5 my-8 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-[#0A0A0A]">Crear Temporada {nextNumber}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Participantes y equipos (texto libre) */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase tracking-wider text-neutral-500">
            Participantes y equipos (sin repetir)
          </label>
          {players.length === 0 ? (
            <p className="text-xs text-red-600">
              Primero añade jugadores en la pestaña "Jugadores" o carga datos de ejemplo.
            </p>
          ) : (
            <div className="space-y-2">
              {players.map((p) => {
                const sel = selected.find((x) => x.playerId === p.id);
                return (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2"
                  >
                    <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(sel)}
                        onChange={() => toggle(p)}
                        className="w-4 h-4 accent-[#0A0A0A]"
                      />
                      {p.name}
                    </label>
                    {sel && (
                      <input
                        type="text"
                        list="efootball-clubs-list"
                        value={sel.club}
                        onChange={(e) => updateClub(p.id, e.target.value)}
                        placeholder="Escribe cualquier equipo..."
                        className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold min-w-[200px] outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reglas de Liga */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5] space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#0A0A0A]">Ajustes de Liga</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Estética</label>
              <select
                value={ligaTheme}
                onChange={(e) => setLigaTheme(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                {THEME_LIST.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Formato</label>
              <select
                value={ligaLegs}
                onChange={(e) => setLigaLegs(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value={1}>Solo ida</option>
                <option value={2}>Ida y vuelta</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Desempate</label>
              <select
                value={tieBreaker}
                onChange={(e) => setTieBreaker(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="h2h">Enfrentamiento directo</option>
                <option value="gd">Diferencia de goles</option>
                <option value="gf">Goles a favor</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={playoffs}
              onChange={(e) => setPlayoffs(e.target.checked)}
              className="w-4 h-4 accent-[#0A0A0A]"
            />
            Activar Playoffs al final de la Liga
          </label>

          {playoffs && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div>
                <label className="font-bold text-neutral-600 block mb-1">Rondas Playoff</label>
                <select
                  value={playoffStructure}
                  onChange={(e) => setPlayoffStructure(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
                >
                  <option value="semis_final">Semifinales y Final</option>
                  <option value="solo_final">Solo Final</option>
                </select>
              </div>
              {playoffStructure === 'semis_final' && (
                <div>
                  <label className="font-bold text-neutral-600 block mb-1">Formato Semis</label>
                  <select
                    value={playoffSemisFormat}
                    onChange={(e) => setPlayoffSemisFormat(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
                  >
                    <option value="partido_unico">Partido único</option>
                    <option value="ida_vuelta">Ida y vuelta</option>
                  </select>
                </div>
              )}
              <div>
                <label className="font-bold text-neutral-600 block mb-1">Formato Final</label>
                <select
                  value={playoffFinalFormat}
                  onChange={(e) => setPlayoffFinalFormat(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
                >
                  <option value="partido_unico">Partido único</option>
                  <option value="ida_vuelta">Ida y vuelta</option>
                  <option value="bo3">Al mejor de 3</option>
                  <option value="bo5">Al mejor de 5</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Reglas de Copa */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5] space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#0A0A0A]">Ajustes de Copa</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Estética</label>
              <select
                value={copaTheme}
                onChange={(e) => setCopaTheme(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                {THEME_LIST.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Eliminatorias</label>
              <select
                value={copaFormat}
                onChange={(e) => setCopaFormat(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="partido_unico">Solo ida</option>
                <option value="ida_vuelta">Ida y vuelta</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Final de Copa</label>
              <select
                value={copaFinalFormat}
                onChange={(e) => setCopaFinalFormat(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="partido_unico">Solo ida</option>
                <option value="ida_vuelta">Ida y vuelta</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reglas de Supercopa */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-[#E5E5E5] space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#0A0A0A]">Ajustes de Supercopa</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Estética</label>
              <select
                value={superTheme}
                onChange={(e) => setSuperTheme(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                {THEME_LIST.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Estructura</label>
              <select
                value={superStructure}
                onChange={(e) => setSuperStructure(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="solo_final">Solo Final</option>
                <option value="final_four">Final Four (Semis y Final)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Formato</label>
              <select
                value={superFormat}
                onChange={(e) => setSuperFormat(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="partido_unico">Solo ida</option>
                <option value="ida_vuelta">Ida y vuelta</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#E5E5E5] text-xs font-bold hover:bg-neutral-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-white text-xs font-bold"
          >
            Crear Temporada {nextNumber}
          </button>
        </div>
      </form>
    </div>
  );
}

// =============================================================================
// 10. MODAL: CREAR COMPETICIÓN RÁPIDA
// =============================================================================

function CreateQuickCompModal({ players, onClose, onCreated, showToast }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('liga');
  const [themeId, setThemeId] = useState('champions');
  const [selected, setSelected] = useState([]);

  const [legs, setLegs] = useState(1);
  const [tieBreaker, setTieBreaker] = useState('h2h');
  const [playoffs, setPlayoffs] = useState(false);
  const [playoffStructure, setPlayoffStructure] = useState('semis_final');
  const [playoffSemisFormat, setPlayoffSemisFormat] = useState('partido_unico');
  const [playoffFinalFormat, setPlayoffFinalFormat] = useState('partido_unico');

  const [cupFormat, setCupFormat] = useState('partido_unico');
  const [cupFinalFormat, setCupFinalFormat] = useState('partido_unico');

  const toggle = (p) => {
    setSelected((prev) =>
      prev.some((x) => x.playerId === p.id)
        ? prev.filter((x) => x.playerId !== p.id)
        : [...prev, { playerId: p.id, playerName: p.name, club: p.defaultClub || '' }]
    );
  };

  const updateClub = (playerId, club) => {
    setSelected((prev) => prev.map((x) => (x.playerId === playerId ? { ...x, club } : x)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return showToast('Escribe un nombre para la competición', 'error');
    if (selected.length < 2) return showToast('Selecciona al menos 2 jugadores', 'error');
    const cleaned = selected.map((x) => ({ ...x, club: (x.club || '').trim() }));
    if (cleaned.some((x) => !x.club)) {
      return showToast('Escribe el equipo de todos los participantes', 'error');
    }
    const seen = new Set();
    for (const x of cleaned) {
      const k = x.club.toLowerCase();
      if (seen.has(k)) {
        return showToast(`El equipo "${x.club}" está repetido.`, 'error');
      }
      seen.add(k);
    }

    const id = uid('comp');
    const rules =
      type === 'liga'
        ? {
            legs: Number(legs),
            pointsWin: 3,
            pointsDraw: 1,
            tieBreaker,
            playoffs,
            playoffStructure,
            playoffSemisFormat,
            playoffFinalFormat,
          }
        : {
            format: cupFormat,
            finalFormat: cupFinalFormat,
            tieRule: 'extra_pens',
          };

    const newComp = {
      id,
      seasonId: null,
      type,
      name: name.trim(),
      themeId,
      status: 'active',
      createdAt: Date.now(),
      participants: cleaned,
      rules,
    };

    const newMatches =
      type === 'liga'
        ? generateLeagueMatches(id, cleaned, Number(legs))
        : generateInitialCupMatches(id, cleaned, rules);

    onCreated(newComp, newMatches);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E5E5E5] max-w-xl w-full p-6 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-[#0A0A0A]">Nueva Competición Rápida</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="font-bold text-neutral-600 block mb-1">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Champions del Viernes"
              className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm outline-none focus:ring-2 focus:ring-[#0A0A0A]"
            />
          </div>
          <div>
            <label className="font-bold text-neutral-600 block mb-1">Tipo</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-2.5 py-2.5 rounded-lg border border-neutral-300 bg-white"
            >
              <option value="liga">Liga</option>
              <option value="copa">Copa</option>
            </select>
          </div>
        </div>

        <div className="text-xs">
          <label className="font-bold text-neutral-600 block mb-1">Estética real</label>
          <select
            value={themeId}
            onChange={(e) => setThemeId(e.target.value)}
            className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
          >
            {THEME_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {type === 'liga' ? (
          <div className="p-3.5 rounded-xl bg-neutral-50 border border-[#E5E5E5] space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-neutral-600 block mb-1">Formato</label>
                <select
                  value={legs}
                  onChange={(e) => setLegs(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
                >
                  <option value={1}>Solo ida</option>
                  <option value={2}>Ida y vuelta</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-neutral-600 block mb-1">Desempate</label>
                <select
                  value={tieBreaker}
                  onChange={(e) => setTieBreaker(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
                >
                  <option value="h2h">Enfrentamiento directo</option>
                  <option value="gd">Diferencia de goles</option>
                  <option value="gf">Goles a favor</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={playoffs}
                onChange={(e) => setPlayoffs(e.target.checked)}
                className="w-4 h-4 accent-[#0A0A0A]"
              />
              Incluir Playoffs
            </label>
            {playoffs && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={playoffStructure}
                  onChange={(e) => setPlayoffStructure(e.target.value)}
                  className="px-2 py-1.5 rounded-lg border border-neutral-300 bg-white"
                >
                  <option value="semis_final">Semis y Final</option>
                  <option value="solo_final">Solo Final</option>
                </select>
                {playoffStructure === 'semis_final' && (
                  <select
                    value={playoffSemisFormat}
                    onChange={(e) => setPlayoffSemisFormat(e.target.value)}
                    className="px-2 py-1.5 rounded-lg border border-neutral-300 bg-white"
                  >
                    <option value="partido_unico">Semis: 1 partido</option>
                    <option value="ida_vuelta">Semis: Ida y vuelta</option>
                  </select>
                )}
                <select
                  value={playoffFinalFormat}
                  onChange={(e) => setPlayoffFinalFormat(e.target.value)}
                  className="px-2 py-1.5 rounded-lg border border-neutral-300 bg-white"
                >
                  <option value="partido_unico">Final: 1 partido</option>
                  <option value="ida_vuelta">Final: Ida y vuelta</option>
                  <option value="bo3">Final: Mejor de 3</option>
                  <option value="bo5">Final: Mejor de 5</option>
                </select>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-neutral-50 border border-[#E5E5E5] grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Eliminatorias</label>
              <select
                value={cupFormat}
                onChange={(e) => setCupFormat(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="partido_unico">Solo ida</option>
                <option value="ida_vuelta">Ida y vuelta</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-neutral-600 block mb-1">Final de Copa</label>
              <select
                value={cupFinalFormat}
                onChange={(e) => setCupFinalFormat(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 bg-white"
              >
                <option value="partido_unico">Solo ida</option>
                <option value="ida_vuelta">Ida y vuelta</option>
              </select>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-black uppercase tracking-wider text-neutral-500">
            Participantes y equipos (texto libre)
          </label>
          {players.length === 0 ? (
            <p className="text-xs text-red-600">Primero añade jugadores en la pestaña "Jugadores".</p>
          ) : (
            players.map((p) => {
              const sel = selected.find((x) => x.playerId === p.id);
              return (
                <div
                  key={p.id}
                  className="p-2.5 rounded-xl border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2"
                >
                  <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(sel)}
                      onChange={() => toggle(p)}
                      className="w-4 h-4 accent-[#0A0A0A]"
                    />
                    {p.name}
                  </label>
                  {sel && (
                    <input
                      type="text"
                      list="efootball-clubs-list"
                      value={sel.club}
                      onChange={(e) => updateClub(p.id, e.target.value)}
                      placeholder="Escribe cualquier equipo..."
                      className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold min-w-[200px] outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#E5E5E5] text-xs font-bold hover:bg-neutral-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-white text-xs font-bold"
          >
            Crear competición
          </button>
        </div>
      </form>
    </div>
  );
}

// =============================================================================
// 11. MODAL: ACTA DE PARTIDO
// =============================================================================

function MatchModal({ match, comp, onClose, onSave, showToast }) {
  const [homeScore, setHomeScore] = useState(match.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.awayScore ?? 0);
  const [winnerId, setWinnerId] = useState(match.winnerPlayerId || '');
  const [showStats, setShowStats] = useState(Boolean(match.stats));
  const [homePoss, setHomePoss] = useState(match.stats?.homePossession ?? 50);
  const [homeShots, setHomeShots] = useState(match.stats?.homeShots ?? 0);
  const [awayShots, setAwayShots] = useState(match.stats?.awayShots ?? 0);
  const [homeSot, setHomeSot] = useState(match.stats?.homeSot ?? 0);
  const [awaySot, setAwaySot] = useState(match.stats?.awaySot ?? 0);

  const [events, setEvents] = useState(match.events || []);
  const [evScorer, setEvScorer] = useState('');
  const [evAssist, setEvAssist] = useState('');
  const [evClub, setEvClub] = useState(match.homeClub);

  const isKnockout = match.phase !== 'league';
  const hs = Number(homeScore);
  const as = Number(awayScore);

  const addEvent = () => {
    if (!evScorer.trim()) return;
    setEvents((prev) => [
      ...prev,
      { scorer: evScorer.trim(), assist: evAssist.trim(), club: evClub },
    ]);
    setEvScorer('');
    setEvAssist('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let finalWinner = null;
    if (hs > as) finalWinner = match.homePlayerId;
    else if (as > hs) finalWinner = match.awayPlayerId;
    else if (isKnockout) {
      if (!winnerId && match.leg !== 1) {
        // Permite empate en la ida, pero en partido único exige elegir ganador si empatan
        if (!match.leg) {
          return showToast('En eliminatoria a partido único debes elegir quién ganó el desempate', 'error');
        }
      }
      finalWinner = winnerId || null;
    }

    onSave({
      ...match,
      status: 'played',
      homeScore: hs,
      awayScore: as,
      winnerPlayerId: finalWinner,
      events,
      stats: showStats
        ? {
            homePossession: Number(homePoss),
            homeShots: Number(homeShots),
            awayShots: Number(awayShots),
            homeSot: Number(homeSot),
            awaySot: Number(awaySot),
          }
        : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E5E5E5] max-w-lg w-full p-6 shadow-xl space-y-5 my-8 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
              {comp?.name} · {match.roundName}
            </p>
            <h3 className="text-lg font-black text-[#0A0A0A]">Acta del Partido</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Marcador */}
        <div className="grid grid-cols-3 items-center gap-3 p-4 rounded-2xl bg-neutral-50 border border-[#E5E5E5]">
          <div className="text-center">
            <p className="text-xs font-black text-[#0A0A0A] truncate">{match.homeClub}</p>
            <p className="text-[10px] text-neutral-500 truncate">{match.homePlayerName}</p>
            <input
              type="number"
              min={0}
              value={homeScore}
              onChange={(e) => setHomeScore(e.target.value)}
              className="mt-2 w-16 mx-auto text-center py-2 rounded-xl border border-neutral-300 bg-white text-xl font-black outline-none focus:ring-2 focus:ring-[#0A0A0A]"
            />
          </div>
          <div className="text-center text-neutral-400 font-black text-lg">—</div>
          <div className="text-center">
            <p className="text-xs font-black text-[#0A0A0A] truncate">{match.awayClub}</p>
            <p className="text-[10px] text-neutral-500 truncate">{match.awayPlayerName}</p>
            <input
              type="number"
              min={0}
              value={awayScore}
              onChange={(e) => setAwayScore(e.target.value)}
              className="mt-2 w-16 mx-auto text-center py-2 rounded-xl border border-neutral-300 bg-white text-xl font-black outline-none focus:ring-2 focus:ring-[#0A0A0A]"
            />
          </div>
        </div>

        {/* Desempate en eliminatoria */}
        {isKnockout && hs === as && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
            <label className="font-bold text-amber-900 block">
              Ganador en prórroga / penaltis / gol de oro:
            </label>
            <select
              value={winnerId}
              onChange={(e) => setWinnerId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white font-bold"
            >
              <option value="">Selecciona (si procede)...</option>
              <option value={match.homePlayerId}>
                {match.homeClub} ({match.homePlayerName})
              </option>
              <option value={match.awayPlayerId}>
                {match.awayClub} ({match.awayPlayerName})
              </option>
            </select>
          </div>
        )}

        {/* Goleadores y Asistentes */}
        <div className="space-y-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500">
            Goleadores y Asistentes (opcional)
          </h4>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={evScorer}
              onChange={(e) => setEvScorer(e.target.value)}
              placeholder="Goleador"
              className="flex-1 min-w-[110px] px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs"
            />
            <input
              type="text"
              value={evAssist}
              onChange={(e) => setEvAssist(e.target.value)}
              placeholder="Asistencia"
              className="flex-1 min-w-[110px] px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs"
            />
            <select
              value={evClub}
              onChange={(e) => setEvClub(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-neutral-300 text-xs bg-white"
            >
              <option value={match.homeClub}>{match.homeClub}</option>
              <option value={match.awayClub}>{match.awayClub}</option>
            </select>
            <button
              type="button"
              onClick={addEvent}
              className="px-3 py-1.5 rounded-lg bg-[#0A0A0A] text-white text-xs font-bold"
            >
              +
            </button>
          </div>
          {events.length > 0 && (
            <ul className="space-y-1 text-xs pt-1">
              {events.map((ev, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-neutral-50 border border-[#E5E5E5]"
                >
                  <span>
                    ⚽ <strong>{ev.scorer}</strong> {ev.assist ? `(asist. ${ev.assist})` : ''} · {ev.club}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEvents(events.filter((_, idx) => idx !== i))}
                    className="text-neutral-400 hover:text-red-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Stats avanzadas de eFootball */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={showStats}
              onChange={(e) => setShowStats(e.target.checked)}
              className="w-4 h-4 accent-[#0A0A0A]"
            />
            Añadir estadísticas del partido (Posesión, Tiros, Tiros a puerta)
          </label>
          {showStats && (
            <div className="p-3.5 rounded-xl bg-neutral-50 border border-[#E5E5E5] space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>{match.homeClub}: {homePoss}%</span>
                  <span>Posesión</span>
                  <span>{match.awayClub}: {100 - homePoss}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={homePoss}
                  onChange={(e) => setHomePoss(Number(e.target.value))}
                  className="w-full accent-[#0A0A0A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-neutral-600 block mb-1">Tiros ({match.homeClub})</label>
                  <input
                    type="number"
                    min={0}
                    value={homeShots}
                    onChange={(e) => setHomeShots(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-neutral-600 block mb-1">Tiros ({match.awayClub})</label>
                  <input
                    type="number"
                    min={0}
                    value={awayShots}
                    onChange={(e) => setAwayShots(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-neutral-600 block mb-1">A puerta ({match.homeClub})</label>
                  <input
                    type="number"
                    min={0}
                    value={homeSot}
                    onChange={(e) => setHomeSot(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-neutral-600 block mb-1">A puerta ({match.awayClub})</label>
                  <input
                    type="number"
                    min={0}
                    value={awaySot}
                    onChange={(e) => setAwaySot(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#E5E5E5] text-xs font-bold hover:bg-neutral-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-white text-xs font-bold"
          >
            Guardar resultado
          </button>
        </div>
      </form>
    </div>
  );
}
