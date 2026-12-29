import React, { useState } from 'react';
import {
  BarChart3,
  Award,
  PieChart,
  Layers,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  Smartphone,
  Users,
  Volume2,
} from 'lucide-react';
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import "../css/DashboardGraphs.css";

// ----------------------------------------------------------------------------
// 1. Course Enrollment Distribution Interactive Bar & Column Chart
// ----------------------------------------------------------------------------
export const CourseEnrollmentBarChart = ({ courses = [], totalEnrollments = 0 }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [chartView, setChartView] = useState('horizontal'); // 'horizontal' | 'column'

  if (!courses || courses.length === 0) {
    return (
      <Card elevated>
        <div className="dashboard-graphs-s1" >
          <div className="dashboard-graphs-s2" >
            <BarChart3 size={18} color="var(--primary)" />
            <h3 className="dashboard-graphs-s3" >Enrollment Distribution by Course</h3>
          </div>
          <span className="dashboard-graphs-s4" >0 Total Registrations</span>
        </div>
        <p className="dashboard-graphs-s5" >
          No course enrollments recorded yet.
        </p>
      </Card>
    );
  }

  const maxVal = Math.max(
    ...courses.map((c) => Math.max(c.enrolled_count || 0, c.shortlisted_count || 0)),
    1
  );

  let axisMax = maxVal;
  let ticks = [0, 1];
  if (maxVal <= 2) {
    axisMax = 2;
    ticks = [0, 1, 2];
  } else if (maxVal <= 5) {
    axisMax = 5;
    ticks = [0, 1, 2, 3, 4, 5];
  } else if (maxVal <= 10) {
    axisMax = 10;
    ticks = [0, 2, 4, 6, 8, 10];
  } else {
    const step = Math.ceil(maxVal / 5);
    axisMax = step * 5;
    ticks = [0, step, step * 2, step * 3, step * 4, axisMax];
  }

  return (
    <Card elevated>
      {/* Top Header & Chart Controls */}
      <div
        className="dashboard-graphs-s6" 
      >
        <div className="dashboard-graphs-s2" >
          <BarChart3 size={18} color="var(--primary)" />
          <div>
            <h3 className="dashboard-graphs-s3" >Enrollment Distribution by Course</h3>
            <span className="dashboard-graphs-s7" >
              Comparative Analysis: Total Applications vs Shortlisted (ATS ≥ 70)
            </span>
          </div>
        </div>

        <div className="dashboard-graphs-s8" >
          {/* Visual Legend */}
          <div className="dashboard-graphs-s9" >
            <span className="dashboard-graphs-s10" >
              <span className="dashboard-graphs-s11"  />
              Total Enrolled
            </span>
            <span className="dashboard-graphs-s12" >
              <span className="dashboard-graphs-s13"  />
              Shortlisted
            </span>
          </div>

          {/* Chart View Switcher */}
          <div className="dashboard-graphs-s14" >
            <button
              type="button"
              onClick={() => setChartView('horizontal')}
              className="dashboard-graphs-s15" style={{ background: chartView === 'horizontal' ? 'var(--primary)' : 'transparent', color: chartView === 'horizontal' ? '#fff' : 'var(--text-muted)' }}
            >
              Horizontal Bars
            </button>
            <button
              type="button"
              onClick={() => setChartView('column')}
              className="dashboard-graphs-s15" style={{ background: chartView === 'column' ? 'var(--primary)' : 'transparent', color: chartView === 'column' ? '#fff' : 'var(--text-muted)' }}
            >
              Vertical Columns
            </button>
          </div>
        </div>
      </div>

      {/* VIEW A: HORIZONTAL CARTESIAN BAR GRAPH */}
      {chartView === 'horizontal' ? (
        <div className="dashboard-graphs-s16" >
          {/* Plot Area with Courses (With Dedicated Right-Side Scroller) */}
          <div
            className="graph-scrollbar-right dashboard-graphs-s17"
           
          >
            {courses.map((course, idx) => {
              const enrolledPct = Math.round(((course.enrolled_count || 0) / axisMax) * 100);
              const shortlistedPct = Math.round(((course.shortlisted_count || 0) / axisMax) * 100);
              const isHovered = hoveredIdx === idx;

              return (
                <div
                  key={course.id || idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="dashboard-graphs-s18" style={{ background: isHovered ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.02)', border: isHovered ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(255, 255, 255, 0.04)' }}
                >
                  {/* Course Header Info */}
                  <div className="dashboard-graphs-s19" >
                    <div className="dashboard-graphs-s20" >
                      <span className="dashboard-graphs-s21" >
                        {course.title}
                      </span>
                      <Badge variant="primary" className="dashboard-graphs-s22" >
                        {course.level}
                      </Badge>
                      <span className="dashboard-graphs-s7" >
                        ({course.duration_weeks} wks)
                      </span>
                    </div>

                    <div className="dashboard-graphs-s23" >
                      <span className="dashboard-graphs-s24" >
                        Avg ATS: {course.avg_ats_score}%
                      </span>
                      <span className="dashboard-graphs-s25" >
                        {course.percentage_of_total}% share
                      </span>
                    </div>
                  </div>

                  {/* Real Coordinate Bar Plane with Vertical Grid Lines */}
                  <div
                    className="dashboard-graphs-s26" 
                  >
                    {/* Vertical Dashed Grid Lines based on X-axis ticks */}
                    {ticks.map((t) => (
                      <div
                        key={t}
                        className="dashboard-graphs-s27" style={{ left: `${(t / axisMax) * 100}%` }}
                      />
                    ))}

                    {/* 1. Total Enrolled Bar */}
                    <div className="dashboard-graphs-s28" >
                      <div
                        className="dashboard-graphs-s29" style={{ width: `${Math.max(enrolledPct, 4)}%`, boxShadow: isHovered ? '0 0 12px rgba(99, 102, 241, 0.45)' : 'none' }}
                      >
                        <span className="dashboard-graphs-s30" >
                          {course.enrolled_count}
                        </span>
                      </div>
                      <span className="dashboard-graphs-s31" >
                        {course.enrolled_count === 1 ? '1 applicant' : `${course.enrolled_count} applicants`}
                      </span>
                    </div>

                    {/* 2. Shortlisted Qualified Bar */}
                    <div className="dashboard-graphs-s28" >
                      <div
                        className="dashboard-graphs-s32" style={{ width: `${Math.max(shortlistedPct, 3)}%`, boxShadow: isHovered ? '0 0 10px rgba(16, 185, 129, 0.45)' : 'none' }}
                      >
                        <span className="dashboard-graphs-s33" >
                          {course.shortlisted_count}
                        </span>
                      </div>
                      <span className="dashboard-graphs-s34" >
                        {course.shortlisted_count} qualified
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Unified X-Axis Baseline and Numerical Grid Scale */}
          <div className="dashboard-graphs-s35" >
            <div className="dashboard-graphs-s36" >
              {ticks.map((t) => (
                <div
                  key={t}
                  className="dashboard-graphs-s37" style={{ left: `${(t / axisMax) * 100}%` }}
                />
              ))}
            </div>
            <div className="dashboard-graphs-s38" >
              {ticks.map((t) => (
                <span key={t} className="dashboard-graphs-s39" >
                  {t}
                </span>
              ))}
            </div>
            <div className="dashboard-graphs-s40" >
              Applicant & Qualified Registration Count Scale
            </div>
          </div>
        </div>
      ) : (
        /* VIEW B: VERTICAL CARTESIAN COLUMN GRAPH */
        <div className="graph-scrollbar-right dashboard-graphs-s41">
          <div
            className="dashboard-graphs-s42" 
          >
            {/* Horizontal Gridlines spanning chart */}
            {ticks.map((t) => (
              <div
                key={t}
                className="dashboard-graphs-s43" style={{ bottom: `${(t / axisMax) * 100}%` }}
              >
                <span className="dashboard-graphs-s44" >
                  {t}
                </span>
              </div>
            ))}

            {/* Courses Dual Pillars */}
            {courses.map((course, idx) => {
              const enrolledHeight = Math.max(14, Math.round(((course.enrolled_count || 0) / axisMax) * 100));
              const shortlistedHeight = Math.max(10, Math.round(((course.shortlisted_count || 0) / axisMax) * 100));
              const isHovered = hoveredIdx === idx;

              return (
                <div
                  key={course.id || idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="dashboard-graphs-s45" 
                >
                  {/* Dual Pillars (Enrolled vs Shortlisted) */}
                  <div className="dashboard-graphs-s46" >
                    {/* Enrolled Column */}
                    <div className="dashboard-graphs-s47" >
                      <span className="dashboard-graphs-s48" >
                        {course.enrolled_count}
                      </span>
                      <div
                        className="dashboard-graphs-s49" style={{ height: `${enrolledHeight}%`, boxShadow: isHovered ? '0 0 14px rgba(99, 102, 241, 0.5)' : 'none' }}
                      />
                    </div>

                    {/* Shortlisted Column */}
                    <div className="dashboard-graphs-s47" >
                      <span className="dashboard-graphs-s50" >
                        {course.shortlisted_count}
                      </span>
                      <div
                        className="dashboard-graphs-s51" style={{ height: `${shortlistedHeight}%`, boxShadow: isHovered ? '0 0 12px rgba(16, 185, 129, 0.5)' : 'none' }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Labels for Columns */}
          <div className="dashboard-graphs-s52" >
            {courses.map((course, idx) => (
              <div
                key={course.id || idx}
                className="dashboard-graphs-s53" 
              >
                <div
                  className="dashboard-graphs-s54" style={{ color: hoveredIdx === idx ? '#fff' : '#e5e7eb' }}
                  title={course.title}
                >
                  {course.title}
                </div>
                <div className="dashboard-graphs-s55" >
                  <Badge variant="primary" className="dashboard-graphs-s56" >
                    {course.level}
                  </Badge>
                  <span className="dashboard-graphs-s57" >
                    {course.avg_ats_score}% ATS
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};


// ----------------------------------------------------------------------------
// 2. ATS Score Qualification Histogram Frequency Graph
// ----------------------------------------------------------------------------
export const AtsHistogramChart = ({
  atsDistribution = {},
  totalEvaluations = 1,
  avgAtsScore = 0,
}) => {
  const [hoveredTier, setHoveredTier] = useState(null);

  const tiers = [
    { key: 'tier_90_100', label: '90-100%', desc: 'Exceptional Match', count: atsDistribution.tier_90_100 || 0, color: '#10b981', gradient: ['#10b981', '#059669'] },
    { key: 'tier_80_89', label: '80-89%', desc: 'High Potential', count: atsDistribution.tier_80_89 || 0, color: '#34d399', gradient: ['#34d399', '#0d9488'] },
    { key: 'tier_70_79', label: '70-79%', desc: 'Direct Match', count: atsDistribution.tier_70_79 || 0, color: '#38bdf8', gradient: ['#38bdf8', '#0284c7'] },
    { key: 'tier_50_69', label: '50-69%', desc: 'Skills Gap', count: atsDistribution.tier_50_69 || 0, color: '#f59e0b', gradient: ['#f59e0b', '#d97706'] },
    { key: 'tier_below_50', label: '< 50%', desc: 'Not Qualified', count: atsDistribution.tier_below_50 || 0, color: '#f43f5e', gradient: ['#f43f5e', '#e11d48'] },
  ];

  const maxCount = Math.max(...tiers.map((t) => t.count), 1);
  const total = Math.max(totalEvaluations, 1);

  return (
    <Card elevated>
      <div
        className="dashboard-graphs-s1" 
      >
        <div className="dashboard-graphs-s2" >
          <Award size={18} color="#fbbf24" />
          <h3 className="dashboard-graphs-s3" >ATS Score Qualification Histogram</h3>
        </div>
        <span
          className="dashboard-graphs-s58" 
        >
          Shortlist Cutoff: 70%
        </span>
      </div>

      {/* Modern SVG Histogram Visualizer */}
      <div className="dashboard-graphs-s59" >
        <div
          className="dashboard-graphs-s60" 
        >
          {/* Reference Dotted Cutoff Line */}
          <div
            className="dashboard-graphs-s61" 
          >
            <span className="dashboard-graphs-s62" >
              Cutoff Threshold (≥70%)
            </span>
          </div>

          {tiers.map((tier, idx) => {
            const heightPct = tier.count > 0 ? Math.max(16, Math.round((tier.count / maxCount) * 100)) : 6;
            const sharePercent = Math.round((tier.count / total) * 100);
            const isHovered = hoveredTier === idx;

            return (
              <div
                key={tier.key}
                onMouseEnter={() => setHoveredTier(idx)}
                onMouseLeave={() => setHoveredTier(null)}
                className="dashboard-graphs-s63" 
              >
                {/* Count badge on top of bar */}
                <div
                  className="dashboard-graphs-s64" style={{ color: isHovered ? '#fff' : tier.color, transform: isHovered ? 'scale(1.15)' : 'scale(1)' }}
                >
                  {tier.count}
                </div>

                {/* Histogram Column */}
                <div
                  className="dashboard-graphs-s65" style={{ height: `${heightPct}%`, background: `linear-gradient(180deg, ${tier.gradient[0]} 0%, ${tier.gradient[1]} 100%)`, boxShadow: isHovered ? `0 0 16px ${tier.color}` : 'none' }}
                />
              </div>
            );
          })}
        </div>

        {/* Labels below histogram columns */}
        <div className="dashboard-graphs-s66" >
          {tiers.map((tier, idx) => (
            <div
              key={tier.key}
              className="dashboard-graphs-s67" style={{ color: hoveredTier === idx ? '#fff' : tier.color }}
            >
              {tier.label}
              <div className="dashboard-graphs-s68" >
                {Math.round((tier.count / total) * 100)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Summary Footnote */}
      <div
        className="dashboard-graphs-s69" 
      >
        <span className="dashboard-graphs-s25" >Average candidate alignment:</span>
        <strong className="dashboard-graphs-s70" >{avgAtsScore}% ATS Match</strong>
      </div>
    </Card>
  );
};


// ----------------------------------------------------------------------------
// 3. Application Status Breakdown Interactive Donut Chart Graph
// ----------------------------------------------------------------------------
export const ApplicationStatusDonutChart = ({ summary = {} }) => {
  const shortlisted = Number(summary.total_shortlisted || 0);
  const rejected = Number(summary.total_rejected || 0);
  const pending = Number(summary.total_pending || 0);
  const total = Math.max(shortlisted + rejected + pending, 1);

  const radius = 64;
  const circumference = 2 * Math.PI * radius; // ~402.12

  const shortRate = Math.round((shortlisted / total) * 100);
  const rejRate = Math.round((rejected / total) * 100);
  const pendRate = Math.max(0, 100 - shortRate - rejRate);

  const shortDash = (shortRate / 100) * circumference;
  const rejDash = (rejRate / 100) * circumference;
  const pendDash = (pendRate / 100) * circumference;

  return (
    <Card elevated>
      <div className="dashboard-graphs-s71" >
        <PieChart size={17} color="#a855f7" />
        <h4 className="dashboard-graphs-s72" >Application Status Breakdown</h4>
      </div>

      <div className="dashboard-graphs-s73" >
        {/* SVG Donut Chart */}
        <div className="dashboard-graphs-s74" >
          <svg viewBox="0 0 160 160" width="100%" height="100%">
            {/* Background circle track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="20"
            />

            {/* Shortlisted Segment (Emerald) */}
            {shortDash > 0 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#10b981"
                strokeWidth="20"
                strokeDasharray={`${shortDash} ${circumference}`}
                strokeDashoffset="0"
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
                className="dashboard-graphs-s75" 
              />
            )}

            {/* Rejected Segment (Rose) */}
            {rejDash > 0 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="20"
                strokeDasharray={`${rejDash} ${circumference}`}
                strokeDashoffset={-shortDash}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
                className="dashboard-graphs-s75" 
              />
            )}

            {/* Pending Segment (Sky) */}
            {pendDash > 0 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="20"
                strokeDasharray={`${pendDash} ${circumference}`}
                strokeDashoffset={-(shortDash + rejDash)}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
                className="dashboard-graphs-s75" 
              />
            )}
          </svg>

          {/* Center Statistic */}
          <div
            className="dashboard-graphs-s76" 
          >
            <span className="dashboard-graphs-s77" >
              {summary.shortlist_rate || shortRate}%
            </span>
            <span className="dashboard-graphs-s78" >
              Qualified
            </span>
          </div>
        </div>
      </div>

      {/* Legend & Count Telemetry */}
      <div className="dashboard-graphs-s79" >
        <div className="dashboard-graphs-s80" >
          <span className="dashboard-graphs-s81" >
            <span className="dashboard-graphs-s82"  /> Shortlisted
          </span>
          <strong className="dashboard-graphs-s83" >{shortlisted} ({shortRate}%)</strong>
        </div>

        <div className="dashboard-graphs-s80" >
          <span className="dashboard-graphs-s84" >
            <span className="dashboard-graphs-s85"  /> Not Shortlisted
          </span>
          <strong className="dashboard-graphs-s83" >{rejected} ({rejRate}%)</strong>
        </div>

        <div className="dashboard-graphs-s80" >
          <span className="dashboard-graphs-s86" >
            <span className="dashboard-graphs-s87"  /> Under Review
          </span>
          <strong className="dashboard-graphs-s83" >{pending} ({pendRate}%)</strong>
        </div>
      </div>
    </Card>
  );
};


// ----------------------------------------------------------------------------
// 4. Curriculum Level Distribution Visual Pillar Graph
// ----------------------------------------------------------------------------
export const CurriculumLevelChart = ({ courseLevels = {} }) => {
  const levels = [
    { name: 'Beginner', count: courseLevels.Beginner || 0, color: '#10b981' },
    { name: 'Intermediate', count: courseLevels.Intermediate || 0, color: '#818cf8' },
    { name: 'Advanced', count: courseLevels.Advanced || 0, color: '#f59e0b' },
  ];

  const maxLevelCount = Math.max(...levels.map((l) => l.count), 1);
  const totalCourses = levels.reduce((sum, l) => sum + l.count, 0);

  return (
    <Card elevated>
      <div className="dashboard-graphs-s88" >
        <div className="dashboard-graphs-s2" >
          <Layers size={17} color="#38bdf8" />
          <h4 className="dashboard-graphs-s72" >Curriculum Level Distribution</h4>
        </div>
        <span className="dashboard-graphs-s89" >
          {totalCourses} Total Tracks
        </span>
      </div>

      {/* 3 Pillar Bars */}
      <div className="dashboard-graphs-s90" >
        {levels.map((lvl) => {
          const heightPct = lvl.count > 0 ? Math.max(18, Math.round((lvl.count / maxLevelCount) * 100)) : 8;

          return (
            <div key={lvl.name} className="dashboard-graphs-s91" >
              <span className="dashboard-graphs-s92" style={{ color: lvl.color }}>
                {lvl.count}
              </span>
              <div
                className="dashboard-graphs-s93" style={{ height: `${heightPct}%`, background: lvl.color, boxShadow: `0 0 10px ${lvl.color}33` }}
              />
            </div>
          );
        })}
      </div>

      <div className="dashboard-graphs-s94" >
        {levels.map((lvl) => (
          <div key={lvl.name} className="dashboard-graphs-s95" style={{ color: lvl.color }}>
            {lvl.name}
          </div>
        ))}
      </div>
    </Card>
  );
};


// ----------------------------------------------------------------------------
// 5. Exam Integrity Telemetry Radial Gauge Graph
// ----------------------------------------------------------------------------
export const IntegrityGaugeChart = ({ summary = {} }) => {
  const total = summary.total_assignments || 0;
  const violations = summary.violation_lockouts || 0;
  const cleanPasses = Math.max(0, total - violations);

  // Platform integrity rate (100% clean if 0 violations)
  const integrityScore = total > 0 ? Math.max(0, Math.round(((total - violations) / total) * 100)) : 100;
  const isHealthy = integrityScore >= 80;

  // Semi-circle gauge (radius 55, arc = PI * 55 ~ 172.78)
  const arcLength = Math.PI * 55;
  const fillLength = (integrityScore / 100) * arcLength;

  return (
    <Card elevated>
      <div className="dashboard-graphs-s96" >
        <ShieldCheck size={17} color="#10b981" />
        <h4 className="dashboard-graphs-s72" >Exam Integrity Telemetry</h4>
      </div>

      {/* Semi-circle Gauge Meter */}
      <div className="dashboard-graphs-s97" >
        <svg viewBox="0 0 180 100" width="100%" height="100%">
          {/* Background Arc */}
          <path
            d="M 25 90 A 55 55 0 0 1 155 90"
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Active Integrity Arc */}
          <path
            d="M 25 90 A 55 55 0 0 1 155 90"
            fill="none"
            stroke={isHealthy ? '#10b981' : '#f59e0b'}
            strokeWidth="14"
            strokeDasharray={`${fillLength} ${arcLength}`}
            strokeDashoffset="0"
            strokeLinecap="round"
            className="dashboard-graphs-s75" 
          />
        </svg>

        {/* Center Rating */}
        <div
          className="dashboard-graphs-s98" 
        >
          <div className="dashboard-graphs-s99" style={{ color: isHealthy ? '#6ee7b7' : '#fbbf24' }}>
            {integrityScore}%
          </div>
          <div className="dashboard-graphs-s100" >
            Clean Session Rate
          </div>
        </div>
      </div>

      {/* Real-time Telemetry Stats */}
      <div className="dashboard-graphs-s101" >
        <div className="dashboard-graphs-s80" >
          <span className="dashboard-graphs-s102" >Assessments Monitored:</span>
          <strong className="dashboard-graphs-s83" >{total}</strong>
        </div>
        <div className="dashboard-graphs-s80" >
          <span className="dashboard-graphs-s102" >YOLO Vision Frames Checked:</span>
          <strong className="dashboard-graphs-s103" >{summary.total_proctor_frames || 0}</strong>
        </div>
        <div className="dashboard-graphs-s80" >
          <span style={{ color: violations > 0 ? '#fda4af' : 'var(--text-muted)' }}>Academic Lockouts Enforced:</span>
          <strong style={{ color: violations > 0 ? '#f43f5e' : '#10b981' }}>{violations}</strong>
        </div>
      </div>
    </Card>
  );
};

