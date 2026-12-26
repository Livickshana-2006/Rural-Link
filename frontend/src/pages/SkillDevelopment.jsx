
import React, { useEffect, useState } from 'react';
import {
  BrainCircuit, Target, TrendingUp, BookOpen,
  RefreshCw, AlertCircle, CheckCircle2, Sparkles,
  BriefcaseBusiness, Clock, PlayCircle, GraduationCap,
  ArrowUpRight, Zap, Award, ChevronRight, Layers
} from 'lucide-react';
import api from '../services/api';

const styles = `
.rl-career {
  color: #243449;
  max-width: 1440px;
  margin: 0 auto;
  padding-bottom: 36px;
}
.rl-career * { box-sizing: border-box; }
.rl-career .rl-muted { color: #7c8998; }
.rl-career .rl-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #b18c50;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.7px;
  text-transform: uppercase;
}
.rl-career .rl-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 24px;
}
.rl-career .rl-heading h1 {
  font-size: clamp(25px, 3vw, 34px);
  letter-spacing: -1.1px;
  color: #172b43;
  margin: 7px 0;
  font-weight: 800;
}
.rl-career .rl-heading p {
  color: #788697;
  font-size: 14px;
  line-height: 1.7;
  margin: 0;
}
.rl-career button { font: inherit; }
.rl-career .rl-refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #fff;
  color: #263b53;
  border: 1px solid #dce3eb;
  padding: 10px 15px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: .2s;
  white-space: nowrap;
}
.rl-career .rl-refresh:hover {
  border-color: #b18c50;
  background: #fbfaf7;
}
.rl-career .rl-refresh:disabled { opacity: .6; cursor: wait; }

.rl-career .rl-hero {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1.5fr .7fr;
  gap: 24px;
  padding: 34px;
  border-radius: 19px;
  color: white;
  background: linear-gradient(118deg, #14263d 0%, #203b58 62%, #294764 100%);
  box-shadow: 0 13px 32px rgba(20,38,61,.13);
  margin-bottom: 22px;
}
.rl-career .rl-hero:after {
  content: "";
  position: absolute;
  width: 300px;
  height: 300px;
  right: 12%;
  top: -190px;
  border: 1px solid rgba(255,255,255,.09);
  border-radius: 50%;
  box-shadow: 0 0 0 35px rgba(255,255,255,.025), 0 0 0 75px rgba(255,255,255,.02);
  pointer-events: none;
}
.rl-career .rl-hero-copy { position: relative; z-index: 1; }
.rl-career .rl-hero .rl-eyebrow { color: #e1c28b; }
.rl-career .rl-hero h2 {
  font-size: clamp(23px, 3vw, 34px);
  line-height: 1.2;
  letter-spacing: -.8px;
  max-width: 590px;
  margin: 18px 0 12px;
  color: #fff;
}
.rl-career .rl-hero p {
  color: #c4d0dc;
  font-size: 13px;
  line-height: 1.8;
  max-width: 570px;
  margin: 0;
}
.rl-career .rl-hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}
.rl-career .rl-meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 11px;
  color: #e2eaf1;
  background: rgba(255,255,255,.09);
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 8px;
  font-size: 11px;
}
.rl-career .rl-hero-side {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rl-career .rl-ai-orb {
  width: 155px;
  height: 155px;
  border: 1px solid rgba(224,195,143,.42);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #e4c48e;
  background: radial-gradient(circle, rgba(198,166,107,.16), rgba(255,255,255,.025) 68%);
  box-shadow: 0 0 0 13px rgba(255,255,255,.025), 0 0 0 27px rgba(255,255,255,.018);
}
.rl-career .rl-ai-orb span {
  color: #dce5ed;
  font-size: 10px;
  letter-spacing: 1.3px;
  margin-top: 10px;
  font-weight: 700;
}

.rl-career .rl-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 13px;
  margin-bottom: 35px;
}
.rl-career .rl-metric {
  padding: 18px;
  background: #fff;
  border: 1px solid #e8edf2;
  border-radius: 13px;
  min-width: 0;
  box-shadow: 0 4px 13px rgba(29,48,69,.025);
}
.rl-career .rl-metric-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.rl-career .rl-metric-icon {
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: #a27c43;
  background: #f7f1e7;
}
.rl-career .rl-metric strong {
  display: block;
  font-size: 29px;
  letter-spacing: -1px;
  color: #1b3048;
  margin-top: 14px;
}
.rl-career .rl-metric-label {
  display: block;
  color: #536477;
  font-size: 12px;
  font-weight: 700;
  margin-top: 2px;
}
.rl-career .rl-metric small {
  display: block;
  color: #98a3af;
  font-size: 10px;
  margin-top: 6px;
  line-height: 1.5;
}

.rl-career .rl-section { margin-top: 36px; }
.rl-career .rl-section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 17px;
}
.rl-career .rl-section-head h2 {
  color: #192f47;
  font-size: 22px;
  letter-spacing: -.5px;
  margin: 7px 0 5px;
}
.rl-career .rl-section-head p {
  color: #8591a0;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}
.rl-career .rl-count {
  padding: 7px 11px;
  border-radius: 8px;
  color: #82643a;
  background: #f7f1e7;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}

.rl-career .rl-learning {
  background: #fff;
  border: 1px solid #e5eaf0;
  border-radius: 17px;
  overflow: hidden;
  box-shadow: 0 8px 25px rgba(29,48,69,.035);
}
.rl-career .rl-path-top {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 20px;
  padding: 25px 27px;
  background: linear-gradient(110deg, #f8f6f1, #fff);
  border-bottom: 1px solid #edf0f3;
}
.rl-career .rl-path-top h3 {
  color: #1c324b;
  font-size: 20px;
  margin: 9px 0 7px;
}
.rl-career .rl-path-top p {
  color: #7d8997;
  font-size: 12px;
  line-height: 1.7;
  margin: 0;
  max-width: 650px;
}
.rl-career .rl-level {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #947344;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .8px;
}
.rl-career .rl-demand {
  display: inline-block;
  margin-top: 11px;
  padding: 6px 9px;
  border-radius: 6px;
  background: #f2eee5;
  color: #80663e;
  font-size: 10px;
  font-weight: 700;
}
.rl-career .rl-progress-ring {
  width: 84px;
  height: 84px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: conic-gradient(#b18c50 var(--progress), #e8e9e9 0);
  position: relative;
}
.rl-career .rl-progress-ring:before {
  content: "";
  position: absolute;
  inset: 7px;
  background: #fff;
  border-radius: 50%;
}
.rl-career .rl-progress-ring span {
  position: relative;
  z-index: 1;
  color: #20364f;
  font-size: 17px;
  font-weight: 800;
}
.rl-career .rl-path-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 13px 27px;
  border-bottom: 1px solid #edf0f3;
  color: #778697;
  font-size: 11px;
}
.rl-career .rl-path-stats span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.rl-career .rl-module-list { padding: 6px 27px 16px; }
.rl-career .rl-module {
  display: grid;
  grid-template-columns: 34px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 17px 0;
  border-bottom: 1px solid #eef1f4;
}
.rl-career .rl-module:last-child { border-bottom: 0; }
.rl-career .rl-module-number {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: #8d7147;
  background: #f5f0e7;
  font-size: 11px;
  font-weight: 800;
}
.rl-career .rl-module-number.done {
  color: #fff;
  background: #477d68;
}
.rl-career .rl-module h4 {
  color: #243a52;
  font-size: 13px;
  margin: 0 0 5px;
}
.rl-career .rl-module p {
  color: #8994a1;
  font-size: 11px;
  line-height: 1.6;
  margin: 0 0 7px;
}
.rl-career .rl-module-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: #98a2ae;
  font-size: 10px;
}
.rl-career .rl-module-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.rl-career .rl-module-action {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.rl-career .rl-status {
  padding: 6px 9px;
  border-radius: 6px;
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .5px;
  white-space: nowrap;
}
.rl-career .rl-status.not_started {
  color: #778493;
  background: #f0f2f5;
}
.rl-career .rl-status.in_progress {
  color: #99713b;
  background: #faf1df;
}
.rl-career .rl-status.completed {
  color: #36765d;
  background: #eaf4ef;
}
.rl-career .rl-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 11px;
  border-radius: 8px;
  border: 1px solid #dce3e9;
  color: #263e56;
  background: white;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  transition: .2s;
  white-space: nowrap;
}
.rl-career .rl-action:hover {
  border-color: #b18c50;
  color: #8b6938;
  background: #fcfaf6;
}
.rl-career .rl-action:disabled { opacity: .55; cursor: wait; }
.rl-career .rl-completed {
  color: #36765d;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.rl-career .rl-disclaimer {
  display: flex;
  gap: 9px;
  align-items: flex-start;
  color: #8793a0;
  font-size: 10px;
  line-height: 1.7;
  padding: 13px 17px;
  margin-top: 12px;
  border-radius: 9px;
  background: #f4f6f8;
}

.rl-career .rl-skill-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.rl-career .rl-skill-panel {
  padding: 19px;
  background: #fff;
  border: 1px solid #e7ecf1;
  border-radius: 13px;
  min-width: 0;
}
.rl-career .rl-skill-panel-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}
.rl-career .rl-skill-panel-icon {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: #9b7948;
  background: #f6f1e8;
}
.rl-career .rl-skill-panel h3 {
  color: #233950;
  font-size: 13px;
  margin: 0;
}
.rl-career .rl-skill-panel small {
  display: block;
  color: #9aa4af;
  font-size: 10px;
  margin-top: 3px;
}
.rl-career .rl-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.rl-career .rl-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  border-radius: 7px;
  color: #536579;
  background: #f1f4f7;
  font-size: 10px;
  font-weight: 700;
}
.rl-career .rl-chip.matched {
  color: #36745e;
  background: #edf5f0;
}
.rl-career .rl-empty {
  color: #9aa4af;
  font-size: 11px;
  line-height: 1.6;
}
.rl-career .rl-gap-list {
  display: grid;
  gap: 9px;
}
.rl-career .rl-gap-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 8px;
}
.rl-career .rl-gap-item strong {
  color: #43566a;
  font-size: 11px;
  flex: 1;
}
.rl-career .rl-gap-item small {
  color: #8995a2;
  font-size: 9px;
}
.rl-career .rl-priority {
  color: #98723c;
  background: #f8f0e1;
  border-radius: 5px;
  padding: 5px 7px;
  font-size: 9px;
  font-weight: 800;
}
.rl-career .rl-no-gaps {
  padding: 13px;
  background: #f2f7f3;
  border-radius: 9px;
  color: #47745d;
}
.rl-career .rl-no-gaps strong {
  display: block;
  font-size: 11px;
  margin: 7px 0 4px;
}
.rl-career .rl-no-gaps p {
  color: #758d7e;
  font-size: 10px;
  line-height: 1.6;
  margin: 0;
}
.rl-career .rl-method {
  display: flex;
  gap: 13px;
  padding: 17px 19px;
  margin-top: 28px;
  border: 1px solid #e7ebef;
  background: #fafbfc;
  border-radius: 12px;
  color: #9a7949;
}
.rl-career .rl-method strong {
  display: block;
  color: #34495f;
  font-size: 11px;
  margin-bottom: 5px;
}
.rl-career .rl-method p {
  color: #85919f;
  font-size: 10px;
  line-height: 1.7;
  margin: 0;
}
.rl-career .rl-alert {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 13px 15px;
  color: #a34d43;
  background: #fff2f0;
  border: 1px solid #f4d8d4;
  border-radius: 9px;
  font-size: 12px;
  margin-bottom: 17px;
}
.rl-career .rl-empty-path {
  text-align: center;
  padding: 40px 20px;
  color: #8793a0;
}
.rl-career .rl-empty-path h3 {
  color: #34495f;
  font-size: 15px;
  margin: 12px 0 5px;
}
.rl-career .rl-empty-path p {
  font-size: 11px;
  line-height: 1.6;
}
.rl-career .rl-loading {
  display: flex;
  min-height: 300px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #748395;
  font-size: 13px;
}
.rl-career .rl-spin { animation: rl-spin 1s linear infinite; }
@keyframes rl-spin { to { transform: rotate(360deg); } }

@media(max-width: 900px) {
  .rl-career .rl-metrics { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .rl-career .rl-skill-grid { grid-template-columns: 1fr; }
}
@media(max-width: 600px) {
  .rl-career .rl-heading { flex-direction: column; }
  .rl-career .rl-hero { grid-template-columns: 1fr; padding: 25px 21px; }
  .rl-career .rl-hero-side { display: none; }
  .rl-career .rl-metrics { gap: 8px; }
  .rl-career .rl-metric { padding: 13px; }
  .rl-career .rl-metric strong { font-size: 24px; }
  .rl-career .rl-path-top { padding: 19px; }
  .rl-career .rl-progress-ring { width: 65px; height: 65px; }
  .rl-career .rl-progress-ring span { font-size: 14px; }
  .rl-career .rl-path-stats { padding: 12px 19px; gap: 10px; }
  .rl-career .rl-module-list { padding: 4px 16px 12px; }
  .rl-career .rl-module { grid-template-columns: 30px 1fr; gap: 10px; }
  .rl-career .rl-module-action { grid-column: 2; justify-content: flex-start; }
  .rl-career .rl-section-head { align-items: flex-start; }
  .rl-career .rl-section-head h2 { font-size: 19px; }
}
`;

export default function SkillDevelopment() {
  const [analysis, setAnalysis] = useState(null);
  const [learningPaths, setLearningPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [progressError, setProgressError] = useState('');
  const [updatingModule, setUpdatingModule] = useState(null);

  async function loadData(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError('');

    try {
      const [analysisResponse, pathsResponse] = await Promise.all([
        api.get('/workers/me/skill-gaps'),
        api.get('/workers/me/learning-paths')
      ]);

      setAnalysis(analysisResponse.data.analysis);
      setLearningPaths(pathsResponse.data.paths || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your skill development information.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateProgress(moduleId, status) {
    setUpdatingModule(moduleId);
    setProgressError('');

    try {
      await api.patch(
        `/workers/me/learning-modules/${moduleId}/progress`,
        { status }
      );

      setLearningPaths(current =>
        current.map(path => ({
          ...path,
          modules: (path.modules || []).map(module =>
            module.id === moduleId
              ? { ...module, progress_status: status }
              : module
          )
        }))
      );
    } catch (err) {
      setProgressError(
        err.response?.data?.message ||
        'Unable to update module progress. Please try again.'
      );
    } finally {
      setUpdatingModule(null);
    }
  }

  const existingSkills = analysis?.existing_skills || [];
  const matchedSkills = analysis?.matched_skills || [];
  const gaps = analysis?.skill_gaps || [];

  const highPriority = gaps.filter(
    gap => gap.priority === 'High'
  ).length;

  const totalModules = learningPaths.reduce(
    (total, path) => total + (path.modules?.length || 0), 0
  );

  const completedModules = learningPaths.reduce(
    (total, path) =>
      total + (path.modules || []).filter(
        module => module.progress_status === 'completed'
      ).length,
    0
  );

  const overallProgress = totalModules
    ? Math.round((completedModules / totalModules) * 100)
    : 0;

  if (loading) {
    return (
      <div className="rl-career">
        <style>{styles}</style>
        <div className="rl-loading">
          <RefreshCw size={27} className="rl-spin" />
          Loading your career intelligence...
        </div>
      </div>
    );
  }

  return (
    <div className="rl-career">
      <style>{styles}</style>

      <header className="rl-heading">
        <div>
          <span className="rl-eyebrow">RURALLINK / CAREER INTELLIGENCE</span>
          <h1>Skill Development</h1>
          <p>
            Discover your strengths, understand employer demand
            and build skills for your next opportunity.
          </p>
        </div>

        <button
          className="rl-refresh"
          onClick={() => loadData(true)}
          disabled={refreshing}
        >
          <RefreshCw size={14} className={refreshing ? 'rl-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh analysis'}
        </button>
      </header>

      {error && (
        <div className="rl-alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {!error && analysis && (
        <>
          <section className="rl-hero">
            <div className="rl-hero-copy">
              <span className="rl-eyebrow">
                <Sparkles size={14} /> SEMANTIC AI ANALYSIS
              </span>
              <h2>Turn your existing skills into your next opportunity.</h2>
              <p>
                RuralLink uses semantic AI to compare your registered
                abilities with the requirements in available platform vacancies.
              </p>

              <div className="rl-hero-meta">
                <span className="rl-meta-pill">
                  <BriefcaseBusiness size={14} />
                  {analysis.total_vacancies_analysed || 0} vacancies analysed
                </span>
                <span className="rl-meta-pill">
                  <BrainCircuit size={14} />
                  Sentence Transformers
                </span>
                <span className="rl-meta-pill">
                  <Zap size={14} />
                  AI-powered skill comparison
                </span>
              </div>
            </div>

            <div className="rl-hero-side">
              <div className="rl-ai-orb">
                <BrainCircuit size={54} strokeWidth={1.2} />
                <span>CAREER AI</span>
              </div>
            </div>
          </section>

          <section className="rl-metrics">
            <Metric
              icon={<BookOpen size={18} />}
              label="Registered skills"
              value={existingSkills.length}
              note="Skills in your worker profile"
            />
            <Metric
              icon={<CheckCircle2 size={18} />}
              label="Semantic matches"
              value={matchedSkills.length}
              note="Employer requirements matched"
            />
            <Metric
              icon={<Target size={18} />}
              label="Skill gaps"
              value={gaps.length}
              note="Unmatched demanded skills"
            />
            <Metric
              icon={<TrendingUp size={18} />}
              label="High priority"
              value={highPriority}
              note="Based on platform vacancy frequency"
            />
          </section>

          <section className="rl-section">
            <div className="rl-section-head">
              <div>
                <span className="rl-eyebrow">YOUR DEVELOPMENT PLAN</span>
                <h2>My learning pathways</h2>
                <p>
                  Follow your learning journey and track your progress
                  as you complete each module.
                </p>
              </div>
              <span className="rl-count">
                {learningPaths.length} {learningPaths.length === 1 ? 'pathway' : 'pathways'}
              </span>
            </div>

            <div className="rl-metrics">
              <Metric
                icon={<GraduationCap size={18} />}
                label="Learning pathways"
                value={learningPaths.length}
                note="Available development plans"
              />
              <Metric
                icon={<Award size={18} />}
                label="Completed modules"
                value={`${completedModules}/${totalModules}`}
                note="Modules successfully completed"
              />
              <Metric
                icon={<TrendingUp size={18} />}
                label="Overall progress"
                value={`${overallProgress}%`}
                note="Based on completed modules"
              />
              <Metric
                icon={<Layers size={18} />}
                label="Modules remaining"
                value={Math.max(totalModules - completedModules, 0)}
                note="Not yet completed"
              />
            </div>

            {progressError && (
              <div className="rl-alert">
                <AlertCircle size={17} />
                {progressError}
              </div>
            )}

            {learningPaths.length > 0 ? (
              learningPaths.map(path => {
                const modules = path.modules || [];
                const completed = modules.filter(
                  module => module.progress_status === 'completed'
                ).length;
                const percentage = modules.length
                  ? Math.round((completed / modules.length) * 100)
                  : 0;

                return (
                  <article className="rl-learning" key={path.id}>
                    <div className="rl-path-top">
                      <div>
                        <span className="rl-level">
                          <GraduationCap size={14} />
                          {path.current_level} <ChevronRight size={12} /> {path.target_level}
                        </span>
                        <h3>{path.title}</h3>
                        <p>{path.description}</p>
                        <span className="rl-demand">
                          Development priority: {path.priority || 'Optional'}
                        </span>
                      </div>

                      <div
                        className="rl-progress-ring"
                        style={{ '--progress': `${percentage * 3.6}deg` }}
                        aria-label={`${percentage}% completed`}
                      >
                        <span>{percentage}%</span>
                      </div>
                    </div>

                    <div className="rl-path-stats">
                      <span><BookOpen size={13} /> {modules.length} modules</span>
                      <span><CheckCircle2 size={13} /> {completed} completed</span>
                      <span><TrendingUp size={13} /> {percentage}% progress</span>
                    </div>

                    <div className="rl-module-list">
                      {modules.map(module => {
                        const status = module.progress_status || 'not_started';
                        const busy = updatingModule === module.id;

                        return (
                          <div className="rl-module" key={module.id}>
                            <div className={`rl-module-number ${status === 'completed' ? 'done' : ''}`}>
                              {status === 'completed'
                                ? <CheckCircle2 size={16} />
                                : module.sequence_number}
                            </div>

                            <div>
                              <h4>{module.title}</h4>
                              <p>{module.description}</p>
                              <div className="rl-module-meta">
                                <span><Clock size={12} /> {module.estimated_minutes} min</span>
                                <span><BookOpen size={12} /> {module.content_type}</span>
                                <span>{module.difficulty || 'beginner'}</span>
                              </div>
                            </div>

                            <div className="rl-module-action">
                              <span className={`rl-status ${status}`}>
                                {status.replace('_', ' ')}
                              </span>

                              {status === 'completed' ? (
                                <span className="rl-completed">
                                  <CheckCircle2 size={14} /> Done
                                </span>
                              ) : (
                                <button
                                  className="rl-action"
                                  disabled={busy}
                                  onClick={() => updateProgress(
                                    module.id,
                                    status === 'not_started'
                                      ? 'in_progress'
                                      : 'completed'
                                  )}
                                >
                                  {busy ? (
                                    <RefreshCw size={13} className="rl-spin" />
                                  ) : status === 'not_started' ? (
                                    <PlayCircle size={14} />
                                  ) : (
                                    <CheckCircle2 size={14} />
                                  )}
                                  {busy
                                    ? 'Saving...'
                                    : status === 'not_started'
                                      ? 'Start module'
                                      : 'Mark completed'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="rl-learning rl-empty-path">
                <BookOpen size={34} />
                <h3>No learning pathways yet</h3>
                <p>Your personalised learning pathways will appear here when generated.</p>
              </div>
            )}

            <div className="rl-disclaimer">
              <AlertCircle size={15} />
              <span>
                Progress is saved to your RuralLink account. The current modules
                are learning outlines; full lesson content and interactive
                assessments are still under development.
              </span>
            </div>
          </section>

          <section className="rl-section">
            <div className="rl-section-head">
              <div>
                <span className="rl-eyebrow">YOUR SKILL PROFILE</span>
                <h2>Your skills and opportunities</h2>
                <p>
                  See how your existing abilities align with employer
                  requirements and where development may help.
                </p>
              </div>
            </div>

            <div className="rl-skill-grid">
              <SkillPanel
                icon={<BookOpen size={17} />}
                title="Your foundation"
                subtitle={`${existingSkills.length} registered skills`}
              >
                {existingSkills.length ? (
                  <div className="rl-chips">
                    {existingSkills.map(skill => (
                      <span className="rl-chip" key={skill}>
                        <CheckCircle2 size={12} /> {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="rl-empty">
                    No skills registered. Update your worker profile to get started.
                  </p>
                )}
              </SkillPanel>

              <SkillPanel
                icon={<Target size={17} />}
                title="Employer alignment"
                subtitle={`${matchedSkills.length} semantic matches`}
              >
                {matchedSkills.length ? (
                  <div className="rl-chips">
                    {matchedSkills.map(skill => (
                      <span className="rl-chip matched" key={skill}>
                        <CheckCircle2 size={12} /> {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="rl-empty">
                    No matching skills identified in the analysed vacancies.
                  </p>
                )}
              </SkillPanel>

              <SkillPanel
                icon={<TrendingUp size={17} />}
                title="Growth opportunities"
                subtitle={`${gaps.length} identified skill gaps`}
              >
                {gaps.length ? (
                  <div className="rl-gap-list">
                    {gaps.map(gap => (
                      <div className="rl-gap-item" key={gap.skill}>
                        <strong>{gap.skill}</strong>
                        <small>{gap.demand_count} vacancies</small>
                        <span className="rl-priority">{gap.priority}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rl-no-gaps">
                    <CheckCircle2 size={20} />
                    <strong>No immediate skill gaps identified</strong>
                    <p>
                      Your current skills match the requirements identified
                      in the open vacancies analysed. Update your profile as
                      new opportunities become available.
                    </p>
                  </div>
                )}
              </SkillPanel>
            </div>

            {analysis.total_vacancies_analysed === 0 && (
              <p className="rl-empty">
                No open vacancies with skill information were available for this analysis.
              </p>
            )}
          </section>

          <section className="rl-method">
            <BrainCircuit size={21} />
            <div>
              <strong>About the AI analysis</strong>
              <p>
                RuralLink uses Sentence Transformers (all-MiniLM-L6-v2)
                to compare skill descriptions semantically. Demand counts
                represent vacancies in this platform's database, not the
                entire labour market. Semantic similarity indicates a
                potential match; it does not prove proficiency.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Metric({ icon, label, value, note }) {
  return (
    <article className="rl-metric">
      <div className="rl-metric-top">
        <span className="rl-metric-label">{label}</span>
        <span className="rl-metric-icon">{icon}</span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function SkillPanel({ icon, title, subtitle, children }) {
  return (
    <article className="rl-skill-panel">
      <div className="rl-skill-panel-head">
        <span className="rl-skill-panel-icon">{icon}</span>
        <div>
          <h3>{title}</h3>
          <small>{subtitle}</small>
        </div>
      </div>
      {children}
    </article>
  );
}
