
import React, { useEffect, useMemo, useState } from 'react';
import {
  BrainCircuit, MapPin, Target, CheckCircle2, AlertCircle,
  Sparkles, BriefcaseBusiness, GraduationCap, TrendingUp,
  RefreshCw, ChevronDown, ChevronUp, Search, SlidersHorizontal,
  Clock3, Building2, ArrowUpRight, Lightbulb, ShieldCheck
} from 'lucide-react';
import api from '../services/api';

const criteria = [
  { key: 'skills', label: 'Skill compatibility', max: 40 },
  { key: 'location', label: 'Location compatibility', max: 25 },
  { key: 'experience', label: 'Experience', max: 15 },
  { key: 'education', label: 'Education', max: 10 },
  { key: 'availability', label: 'Availability & preference', max: 10 }
];

function MatchBar({ label, score, max }) {
  const value = Math.max(0, Math.min(max, Number(score) || 0));
  const percentage = max ? (value / max) * 100 : 0;

  return (
    <div className="ri-match-bar">
      <div className="ri-bar-label">
        <span>{label}</span>
        <strong>{value}/{max}</strong>
      </div>
      <div className="ri-track">
        <div className="ri-fill" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function ScoreRing({ score }) {
  return (
    <div
      className="ri-score-ring"
      style={{ '--score': `${score * 3.6}deg` }}
      aria-label={`${score}% compatibility`}
    >
      <div>
        <strong>{score}%</strong>
        <span>match</span>
      </div>
    </div>
  );
}

function RecommendationCard({ job, index }) {
  const [expanded, setExpanded] = useState(index === 0);

  const score = Math.max(0, Math.min(100, Number(job.score) || 0));
  const matched = Array.isArray(job.skillMatches) ? job.skillMatches : [];
  const missing = Array.isArray(job.missingSkills) ? job.missingSkills : [];
  const reasons = Array.isArray(job.reasons) ? job.reasons : [];
  const breakdown = job.scoreBreakdown || {};
  const jobSkills = Array.isArray(job.skills) ? job.skills : [];

  return (
    <article className="ri-job-card">
      <div className="ri-card-topline">
        <span className="ri-job-category">
          <BriefcaseBusiness size={13} />
          Employment opportunity
        </span>
        {index === 0 && (
          <span className="ri-top-match">
            <Sparkles size={12} /> Highest match
          </span>
        )}
      </div>

      <div className="ri-card-main">
        <div className="ri-job-content">
          <div className="ri-company-icon">
            <Building2 size={22} />
          </div>

          <div className="ri-job-title-area">
            <h3>{job.title || 'Untitled opportunity'}</h3>
            <p className="ri-employer">
              {job.employer_name || 'Employer'}
            </p>
          </div>
        </div>

        <ScoreRing score={score} />
      </div>

      <div className="ri-job-meta">
        <span><MapPin size={14} />{job.location || 'Location not specified'}</span>
        <span><Clock3 size={14} />{job.job_type || 'Job type not specified'}</span>
      </div>

      {job.description && (
        <p className="ri-description">{job.description}</p>
      )}

      <div className="ri-skill-panel">
        <div className="ri-panel-heading">
          <Target size={16} />
          <strong>Your skill compatibility</strong>
        </div>

        <div className="ri-skill-columns">
          <div>
            <span className="ri-skill-label green">
              <CheckCircle2 size={13} /> Matching skills ({matched.length})
            </span>
            <div className="ri-tags">
              {matched.length ? matched.map(skill => (
                <span className="ri-tag matched" key={skill}>{skill}</span>
              )) : <small>No matching skills identified yet.</small>}
            </div>
          </div>

          <div>
            <span className="ri-skill-label amber">
              <AlertCircle size={13} /> Skills to develop ({missing.length})
            </span>
            <div className="ri-tags">
              {missing.length ? missing.map(skill => (
                <span className="ri-tag missing" key={skill}>{skill}</span>
              )) : <small>No missing skills identified.</small>}
            </div>
          </div>
        </div>
      </div>

      <button
        className="ri-expand"
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span><BrainCircuit size={16} /> Explore match explanation</span>
        {expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>

      {expanded && (
        <div className="ri-details">
          <section className="ri-detail-box">
            <div className="ri-panel-heading">
              <TrendingUp size={16} />
              <strong>Compatibility breakdown</strong>
            </div>
            <p className="ri-detail-caption">
              Understand how your profile contributes to this score.
            </p>
            {criteria.map(item => (
              <MatchBar
                key={item.key}
                label={item.label}
                score={breakdown[item.key]}
                max={item.max}
              />
            ))}
          </section>

          <section className="ri-detail-box">
            <div className="ri-panel-heading">
              <ShieldCheck size={16} />
              <strong>Why this opportunity matches</strong>
            </div>
            {reasons.length ? (
              <ul className="ri-reasons">
                {reasons.map((reason, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ri-detail-caption">
                A detailed explanation is not available for this opportunity.
              </p>
            )}
          </section>

          <section className="ri-detail-box ri-development">
            <div className="ri-panel-heading">
              <Lightbulb size={17} />
              <strong>Your development pathway</strong>
            </div>
            {missing.length ? (
              <>
                <p className="ri-detail-caption">
                  Developing these skills may improve your compatibility with this vacancy.
                </p>
                <div className="ri-tags">
                  {missing.map(skill => (
                    <span className="ri-tag learning" key={skill}>
                      <GraduationCap size={12} /> Learn {skill}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="ri-detail-caption">
                Your listed skills cover all the required skills identified for this vacancy. Continue strengthening your practical experience.
              </p>
            )}
          </section>

          {jobSkills.length > 0 && (
            <p className="ri-required">
              Employer-listed skills: {jobSkills.join(', ')}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default function Recommendations() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('score');

  async function loadRecommendations() {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/workers/recommendations');
      const recommendations = response.data.recommendations || [];
      setItems(
        [...recommendations].sort(
          (a, b) => Number(b.score || 0) - Number(a.score || 0)
        )
      );
    } catch (e) {
      setError(
        e.response?.data?.message ||
        'Could not calculate job recommendations.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecommendations();
  }, []);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = items.filter(job =>
      [
        job.title,
        job.employer_name,
        job.location,
        job.job_type,
        ...(Array.isArray(job.skills) ? job.skills : [])
      ].filter(Boolean).join(' ').toLowerCase().includes(query)
    );

    if (sort === 'score') {
      result.sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
    } else if (sort === 'score-low') {
      result.sort((a, b) => Number(a.score || 0) - Number(b.score || 0));
    } else if (sort === 'title') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return result;
  }, [items, search, sort]);

  const averageScore = items.length
    ? Math.round(items.reduce((sum, item) => sum + Number(item.score || 0), 0) / items.length)
    : 0;

  const topScore = items.length
    ? Math.max(...items.map(item => Number(item.score || 0)))
    : 0;

  const missingCount = new Set(
    items.flatMap(item => Array.isArray(item.missingSkills) ? item.missingSkills : [])
  ).size;

  return (
    <div className="ri-page">
      <header className="ri-header">
        <div>
          <span className="ri-eyebrow">RURALLINK / WORKFORCE INTELLIGENCE</span>
          <h1>Find work that fits you.</h1>
          <p>Explore opportunities, understand your compatibility and discover skills to grow.</p>
        </div>

        <button
          className="ri-refresh"
          onClick={loadRecommendations}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={15} className={loading ? 'ri-spinning' : ''} />
          {loading ? 'Analysing...' : 'Refresh'}
        </button>
      </header>

      <section className="ri-welcome">
        <div className="ri-welcome-icon">
          <BrainCircuit size={24} />
        </div>
        <div>
          <span>YOUR OPPORTUNITY ASSISTANT</span>
          <h2>Make your next career move with clarity.</h2>
          <p>
            Your profile is compared with available vacancies. See what matches,
            what you can improve and why each opportunity appears.
          </p>
        </div>
        <Sparkles className="ri-welcome-sparkle" size={28} />
      </section>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="ri-loading">
          <div className="ri-loading-icon"><BrainCircuit size={24} /></div>
          <strong>Preparing your opportunities</strong>
          <p>Comparing your profile with available vacancies...</p>
        </div>
      ) : (
        <>
          <section className="ri-stats">
            <div className="ri-stat">
              <span className="ri-stat-icon"><BriefcaseBusiness size={18} /></span>
              <div><small>Available matches</small><strong>{items.length}</strong><p>Opportunities for you</p></div>
            </div>
            <div className="ri-stat">
              <span className="ri-stat-icon"><Target size={18} /></span>
              <div><small>Highest compatibility</small><strong>{topScore}%</strong><p>Your strongest match</p></div>
            </div>
            <div className="ri-stat">
              <span className="ri-stat-icon"><TrendingUp size={18} /></span>
              <div><small>Average compatibility</small><strong>{averageScore}%</strong><p>Across all matches</p></div>
            </div>
            <div className="ri-stat">
              <span className="ri-stat-icon"><GraduationCap size={18} /></span>
              <div><small>Skills to develop</small><strong>{missingCount}</strong><p>Distinct skill gaps</p></div>
            </div>
          </section>

          <section className="ri-opportunities">
            <div className="ri-section-title">
              <div>
                <span className="ri-eyebrow">PERSONALIZED FOR YOUR PROFILE</span>
                <h2>Recommended opportunities</h2>
                <p>Explore vacancies ranked by your compatibility.</p>
              </div>
              <span className="ri-count">{filteredItems.length} found</span>
            </div>

            <div className="ri-toolbar">
              <label className="ri-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search job title, location or skill..."
                />
              </label>

              <label className="ri-sort">
                <SlidersHorizontal size={15} />
                <select value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="score">Best match first</option>
                  <option value="score-low">Lowest match first</option>
                  <option value="title">Job title A–Z</option>
                </select>
              </label>
            </div>

            {!items.length ? (
              <div className="ri-empty">
                <div><BriefcaseBusiness size={25} /></div>
                <h3>No opportunities yet</h3>
                <p>Complete your worker profile or check again when employers publish vacancies.</p>
                <button type="button" onClick={loadRecommendations}>Refresh opportunities</button>
              </div>
            ) : !filteredItems.length ? (
              <div className="ri-empty">
                <div><Search size={25} /></div>
                <h3>No matching results</h3>
                <p>Try a different search term.</p>
                <button type="button" onClick={() => setSearch('')}>Clear search</button>
              </div>
            ) : (
              <div className="ri-list">
                {filteredItems.map((job, index) => (
                  <RecommendationCard
                    key={job.id}
                    job={job}
                    index={index}
                  />
                ))}
              </div>
            )}
          </section>

          <footer className="ri-footnote">
            <ShieldCheck size={17} />
            <p>
              <strong>Transparent recommendations.</strong> Current matching
              uses an explainable, rule-based scoring algorithm. NLP and
              machine-learning capabilities are planned for a later integration.
              Compatibility scores are indicators, not guarantees of employment.
            </p>
          </footer>
        </>
      )}
    </div>
  );
}
