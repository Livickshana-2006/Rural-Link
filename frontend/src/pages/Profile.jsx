
import React, { useEffect, useMemo, useState } from 'react';
import {
  UserRound, MapPin, BriefcaseBusiness, GraduationCap,
  Wrench, Languages, Save, CheckCircle2, AlertCircle,
  Sparkles, ShieldCheck, LoaderCircle, Plus, X,
  Pencil, Target
} from 'lucide-react';
import api from '../services/api';

const initialForm = {
  full_name: '', phone: '', village: '', district: '',
  state: '', location: '', education: '', skills: '',
  experience_years: 0, availability: 'available',
  preferred_work: '', languages: ''
};

const suggestions = [
  'Electrical repair', 'Welding', 'Tailoring', 'Agriculture',
  'Plumbing', 'Carpentry', 'Driving', 'Masonry',
  'Computer operation', 'Cooking', 'Machine operation',
  'Customer service'
];

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="rpx-section-title">
      <div className="rpx-section-icon"><Icon size={19} /></div>
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function InputField({ label, name, value, onChange, placeholder, type = 'text', min, max }) {
  return (
    <label className="rpx-field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        min={min}
        max={max}
      />
    </label>
  );
}

export default function Profile() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get('/workers/me');
        if (!active) return;

        const p = data.profile || {};

        setForm({
          ...initialForm,
          ...p,
          phone: p.phone || p.account_phone || '',
          skills: Array.isArray(p.skills) ? p.skills : [],
          languages: Array.isArray(p.languages) ? p.languages.join(', ') : ''
        });
      } catch (e) {
        if (active) setError(e.response?.data?.message || 'Unable to load your profile.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, []);

  const skills = useMemo(
    () => Array.isArray(form.skills) ? form.skills : [],
    [form.skills]
  );

  const update = e => {
    setForm(previous => ({ ...previous, [e.target.name]: e.target.value }));
    setMessage('');
  };

  const addSkill = value => {
    const clean = value.trim();
    if (!clean) return;

    if (skills.some(s => s.toLowerCase() === clean.toLowerCase())) {
      setNewSkill('');
      return;
    }

    if (skills.length >= 30) {
      setError('You can add a maximum of 30 skills.');
      return;
    }

    setForm(previous => ({ ...previous, skills: [...previous.skills, clean] }));
    setNewSkill('');
    setMessage('');
    setError('');
  };

  const removeSkill = value => {
    setForm(previous => ({
      ...previous,
      skills: previous.skills.filter(skill => skill !== value)
    }));
    setMessage('');
  };

  const fields = [
    form.full_name, form.phone, form.village, form.district,
    form.state, form.education, skills.length > 0 ? 'yes' : '',
    Number(form.experience_years) > 0 ? 'yes' : '',
    form.preferred_work, form.languages
  ];

  const completed = fields.filter(value => String(value || '').trim()).length;
  const percentage = Math.round((completed / fields.length) * 100);

  const missing = [
    !form.full_name && 'Add your full name',
    !form.phone && 'Add a contact number',
    !form.village && 'Add your village or town',
    !form.district && 'Add your district',
    !form.education && 'Add your education',
    !skills.length && 'Add at least one skill',
    !form.preferred_work && 'Choose your preferred work type',
    !form.languages && 'Add languages you speak'
  ].filter(Boolean);

  async function save(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    const languages = form.languages.split(',').map(v => v.trim()).filter(Boolean);

    if (skills.length > 30) {
      setError('You can add a maximum of 30 skills.');
      return;
    }

    if (languages.length > 10) {
      setError('You can add a maximum of 10 languages.');
      return;
    }

    setSaving(true);

    try {
      await api.put('/workers/me', {
        ...form,
        experience_years: Number(form.experience_years),
        skills,
        languages
      });
      setMessage('Your profile has been saved successfully.');
    } catch (e) {
      setError(e.response?.data?.message || 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rpx-loading">
        <LoaderCircle className="rpx-spin" size={26} />
        <span>Loading your profile...</span>
      </div>
    );
  }

  return (
    <div className="rpx-page">
      <div className="rpx-breadcrumb">RURALLINK <span>/</span> WORKER PROFILE</div>

      <section className="rpx-hero">
        <div className="rpx-hero-content">
          <span className="rpx-kicker">YOUR PROFESSIONAL IDENTITY</span>
          <h1>Make your skills<br />work for you.</h1>
          <p>Build a profile that helps employers discover your abilities and helps RuralLink find better opportunities for you.</p>
        </div>
        <div className="rpx-hero-art">
          <div className="rpx-art-circle"><UserRound size={48} /></div>
          <span className="rpx-art-dot rpx-dot-one" />
          <span className="rpx-art-dot rpx-dot-two" />
          <span className="rpx-art-dot rpx-dot-three" />
        </div>
      </section>

      {message && <div className="rpx-alert rpx-success"><CheckCircle2 size={18} />{message}</div>}
      {error && <div className="rpx-alert rpx-error"><AlertCircle size={18} />{error}</div>}

      <form onSubmit={save}>
        <div className="rpx-columns">
          <main className="rpx-main">
            <section className="rpx-card">
              <SectionTitle icon={UserRound} title="Personal details" subtitle="How employers can identify and contact you." />
              <div className="rpx-grid">
                <InputField label="Full name" name="full_name" value={form.full_name} onChange={update} />
                <InputField label="Phone number" name="phone" value={form.phone} onChange={update} placeholder="Enter your contact number" />
              </div>
            </section>

            <section className="rpx-card">
              <SectionTitle icon={MapPin} title="Where you're based" subtitle="Help us connect you with work in suitable locations." />
              <div className="rpx-grid">
                <InputField label="Village / Town" name="village" value={form.village} onChange={update} />
                <InputField label="District" name="district" value={form.district} onChange={update} />
                <InputField label="State" name="state" value={form.state} onChange={update} />
                <InputField label="Preferred work location" name="location" value={form.location} onChange={update} placeholder="Example: Coimbatore or nearby areas" />
              </div>
            </section>

            <section className="rpx-card">
              <SectionTitle icon={Wrench} title="Your skills and experience" subtitle="Show employers what you are capable of doing." />

              <div className="rpx-field">
                <span>Your skills</span>
                <div className="rpx-skill-entry">
                  <input
                    value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    placeholder="Type a skill, e.g. Electrical repair"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill(newSkill);
                      }
                    }}
                  />
                  <button type="button" onClick={() => addSkill(newSkill)}><Plus size={17} /> Add</button>
                </div>
                <div className="rpx-skill-tags">
                  {skills.length ? skills.map(skill => (
                    <span className="rpx-skill-tag" key={skill}>
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}><X size={13} /></button>
                    </span>
                  )) : <span className="rpx-empty-skills">Your added skills will appear here.</span>}
                </div>
              </div>

              <div className="rpx-suggestions">
                <span className="rpx-mini-label">SUGGESTED SKILLS</span>
                <div className="rpx-suggestion-list">
                  {suggestions.map(skill => {
                    const selected = skills.some(s => s.toLowerCase() === skill.toLowerCase());
                    return (
                      <button
                        type="button"
                        key={skill}
                        disabled={selected}
                        onClick={() => addSkill(skill)}
                        className={selected ? 'rpx-suggestion active' : 'rpx-suggestion'}
                      >
                        {selected ? <CheckCircle2 size={13} /> : <Plus size={13} />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rpx-grid rpx-top-space">
                <InputField label="Experience (years)" name="experience_years" type="number" min="0" max="60" value={form.experience_years} onChange={update} />
                <InputField label="Education / Qualification" name="education" value={form.education} onChange={update} placeholder="Example: 12th, ITI, Diploma" />
              </div>
            </section>

            <section className="rpx-card">
              <SectionTitle icon={BriefcaseBusiness} title="Work preferences" subtitle="Tell us what kind of opportunity you are looking for." />
              <div className="rpx-grid">
                <label className="rpx-field">
                  <span>Current availability</span>
                  <select name="availability" value={form.availability} onChange={update}>
                    <option value="available">Available for work</option>
                    <option value="seeking_part_time">Seeking part-time work</option>
                    <option value="employed">Currently employed</option>
                  </select>
                </label>
                <InputField label="Preferred work type" name="preferred_work" value={form.preferred_work} onChange={update} placeholder="Example: Full-time, part-time" />
              </div>
            </section>

            <section className="rpx-card">
              <SectionTitle icon={Languages} title="Languages" subtitle="Add the languages you can comfortably communicate in." />
              <InputField label="Languages you know" name="languages" value={form.languages} onChange={update} placeholder="Tamil, English, Malayalam" />
              <span className="rpx-field-hint">Separate multiple languages with commas.</span>
            </section>

            <div className="rpx-save-row">
              <span><ShieldCheck size={16} /> Your information is used for employment matching.</span>
              <button type="submit" disabled={saving} className="rpx-save-button">
                {saving ? <LoaderCircle className="rpx-spin" size={17} /> : <Save size={17} />}
                {saving ? 'Saving...' : 'Save profile'}
              </button>
            </div>
          </main>

          <aside className="rpx-aside">
            <section className="rpx-strength-card">
              <div className="rpx-strength-top">
                <span>PROFILE STRENGTH</span>
                <Target size={19} />
              </div>
              <div className="rpx-percentage">{percentage}<small>%</small></div>
              <div className="rpx-progress"><div style={{ width: `${percentage}%` }} /></div>
              <p>{percentage === 100 ? 'Your profile information is complete.' : 'Complete more details to build a stronger worker profile.'}</p>
              <div className="rpx-stat-line"><span>Completed indicators</span><strong>{completed}/{fields.length}</strong></div>
            </section>

            <section className="rpx-aside-card">
              <div className="rpx-aside-heading"><Sparkles size={18} /><strong>Improve your profile</strong></div>
              {missing.length ? (
                <>
                  <p>A few details can make your profile more useful:</p>
                  <ul>{missing.map(item => <li key={item}><span>+</span>{item}</li>)}</ul>
                </>
              ) : (
                <p className="rpx-good"><CheckCircle2 size={16} /> Your key profile details are filled in.</p>
              )}
            </section>

            <section className="rpx-aside-card rpx-match-card">
              <div className="rpx-match-icon"><GraduationCap size={21} /></div>
              <strong>Better information. Better matches.</strong>
              <p>Your skills, experience, education and location help the RuralLink matching system compare your profile with available jobs.</p>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
