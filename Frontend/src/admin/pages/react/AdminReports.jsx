import React, { useState, useEffect, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  FileBarChart,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Search,
  RefreshCw,
  Code2,
  Mic,
  Award,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  FileSpreadsheet,
  AlertCircle,
  UserCheck,
  UserX,
  Sparkles,
} from 'lucide-react';

import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import Loader from "../../../components/common/react/Loader";
import Modal from "../../../components/common/react/Modal";
import { useToast } from "../../../hooks/useToast";
import { adminApi } from "../../../api/adminApi";
import "../css/AdminReports.css";

const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('ASSIGNMENTS'); // 'ASSIGNMENTS' | 'INTERVIEWS'

  // Assignment reports state
  const [assignmentReports, setAssignmentReports] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState('ALL'); // 'ALL' | 'QUALIFIED' | 'DISQUALIFIED' | 'SHORTLISTED' | 'NOT_SHORTLISTED'
  const [decisionLoadingId, setDecisionLoadingId] = useState(null);

  // Interview reports state
  const [interviewReports, setInterviewReports] = useState([]);
  const [interviewsLoading, setInterviewsLoading] = useState(true);
  const [interviewSearch, setInterviewSearch] = useState('');
  const [selectedInterviewModal, setSelectedInterviewModal] = useState(null);

  const toast = useToast();

  // Fetch Assignment Reports
  const fetchAssignmentReports = useCallback(async () => {
    setAssignmentsLoading(true);
    try {
      const res = await adminApi.getAssignmentReports();
      setAssignmentReports(res?.reports || []);
    } catch (err) {
      console.error('Failed to load assignment reports:', err);
      toast.error('Failed to load AI assignment reports');
    } finally {
      setAssignmentsLoading(false);
    }
  }, [toast]);

  // Fetch Interview Reports
  const fetchInterviewReports = useCallback(async () => {
    setInterviewsLoading(true);
    try {
      const res = await adminApi.getInterviewReports();
      setInterviewReports(res?.reports || []);
    } catch (err) {
      console.error('Failed to load interview reports:', err);
      toast.error('Failed to load AI interview reports');
    } finally {
      setInterviewsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAssignmentReports();
    fetchInterviewReports();
  }, [fetchAssignmentReports, fetchInterviewReports]);

  // Handle Admin Shortlist / Disqualify Decision
  const handleUpdateDecision = async (report, decision) => {
    const actionKey = `${report.course_id}_${report.user_id}_${report.assignment_token}`;
    setDecisionLoadingId(actionKey);
    try {
      await adminApi.updateAssignmentDecision({
        course_id: report.course_id,
        user_id: report.user_id,
        assignment_token: report.assignment_token,
        decision: decision, // 'shortlisted' | 'not_shortlisted'
      });

      const isShortlisted = decision === 'shortlisted';
      toast.success(
        isShortlisted
          ? `Candidate "${report.candidate_name}" is shortlisted for the next AI Interview!`
          : `Candidate "${report.candidate_name}" marked as Not Shortlisted.`
      );

      // Optimistically update state
      setAssignmentReports((prev) =>
        prev.map((item) => {
          if (
            (item.assignment_token && item.assignment_token === report.assignment_token) ||
            (item.course_id === report.course_id && item.user_id === report.user_id)
          ) {
            return {
              ...item,
              interview_shortlisted: isShortlisted,
              interview_status: isShortlisted
                ? 'Shortlisted for Interview'
                : 'Not Shortlisted',
            };
          }
          return item;
        })
      );
    } catch (err) {
      console.error('Failed to update shortlist decision:', err);
      toast.error(err.message || 'Failed to update interview decision');
    } finally {
      setDecisionLoadingId(null);
    }
  };

  // Export Interview Reports to Excel (.xlsx)
  const handleExportInterviewsToExcel = () => {
    try {
      if (!interviewReports || interviewReports.length === 0) {
        toast.error('No interview reports to export');
        return;
      }

      const rows = interviewReports.map((item, index) => ({
        'S.No': index + 1,
        'Candidate Name': item.candidate_name || 'N/A',
        'Candidate Email': item.candidate_email || 'N/A',
        'Course Title': item.course_title || 'N/A',
        'Minutes to Complete': `${item.duration_minutes || 0} mins`,
        'Interview Score (%)': item.interview_score ?? 0,
        'Technical Score': item.technical_score ?? 0,
        'Communication Score': item.communication_score ?? 0,
        'Problem Solving Score': item.problem_solving_score ?? 0,
        'Hiring Verdict': item.hiring_verdict || 'Pending',
        'Session Status': item.status || 'in_progress',
        'Started At': item.started_at ? new Date(item.started_at).toLocaleString() : 'N/A',
        'Completed At': item.completed_at ? new Date(item.completed_at).toLocaleString() : 'N/A',
        'Executive Summary': item.executive_summary || 'N/A',
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);

      // Auto-fit column widths
      const colWidths = [
        { wch: 6 },  // S.No
        { wch: 22 }, // Name
        { wch: 28 }, // Email
        { wch: 32 }, // Course
        { wch: 20 }, // Minutes
        { wch: 18 }, // Interview Score
        { wch: 16 }, // Technical Score
        { wch: 18 }, // Communication
        { wch: 20 }, // Problem Solving
        { wch: 24 }, // Verdict
        { wch: 16 }, // Status
        { wch: 22 }, // Started At
        { wch: 22 }, // Completed At
        { wch: 45 }, // Summary
      ];
      worksheet['!cols'] = colWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'AI Interview Reports');

      const today = new Date().toISOString().split('T')[0];
      const filename = `AI_Interview_Reports_${today}.xlsx`;

      XLSX.writeFile(workbook, filename);
      toast.success(`Successfully downloaded ${filename}`);
    } catch (err) {
      console.error('Failed to export to Excel:', err);
      toast.error('Failed to generate Excel file');
    }
  };

  // Export Assignment Reports to Excel (.xlsx)
  const handleExportAssignmentsToExcel = () => {
    try {
      if (!assignmentReports || assignmentReports.length === 0) {
        toast.error('No assignment reports to export');
        return;
      }

      const rows = assignmentReports.map((item, index) => ({
        'S.No': index + 1,
        'Candidate Name': item.candidate_name || 'N/A',
        'Gmail / Email': item.candidate_email || 'N/A',
        'Course Title': item.course_title || 'N/A',
        'Final Coding Score (%)': item.final_score ?? 0,
        'Qualifies for Next Round': item.qualifies_for_interview ? 'YES (Score >= 50%)' : 'NO (Score < 50%)',
        'Interview Shortlist Decision':
          item.interview_shortlisted === true
            ? 'Shortlisted'
            : item.interview_shortlisted === false
            ? 'Not Shortlisted'
            : 'Pending Decision',
        'Assignment Status': item.status || 'pending',
        'Submitted At': item.submitted_at ? new Date(item.submitted_at).toLocaleString() : 'Pending',
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet['!cols'] = [
        { wch: 6 },
        { wch: 24 },
        { wch: 30 },
        { wch: 32 },
        { wch: 22 },
        { wch: 26 },
        { wch: 28 },
        { wch: 18 },
        { wch: 22 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'AI Assignment Reports');

      const today = new Date().toISOString().split('T')[0];
      const filename = `AI_Assignment_Reports_${today}.xlsx`;

      XLSX.writeFile(workbook, filename);
      toast.success(`Successfully downloaded ${filename}`);
    } catch (err) {
      console.error('Failed to export assignments to Excel:', err);
      toast.error('Failed to generate Excel file');
    }
  };

  // Filtered Assignment Reports
  const filteredAssignments = useMemo(() => {
    return assignmentReports.filter((item) => {
      const q = assignmentSearch.toLowerCase();
      const matchesSearch =
        (item.candidate_name || '').toLowerCase().includes(q) ||
        (item.candidate_email || '').toLowerCase().includes(q) ||
        (item.course_title || '').toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (assignmentFilter === 'QUALIFIED') return item.qualifies_for_interview === true;
      if (assignmentFilter === 'DISQUALIFIED') return item.qualifies_for_interview === false;
      if (assignmentFilter === 'SHORTLISTED') return item.interview_shortlisted === true;
      if (assignmentFilter === 'NOT_SHORTLISTED') return item.interview_shortlisted === false;

      return true;
    });
  }, [assignmentReports, assignmentSearch, assignmentFilter]);

  // Filtered Interview Reports
  const filteredInterviews = useMemo(() => {
    return interviewReports.filter((item) => {
      const q = interviewSearch.toLowerCase();
      return (
        (item.candidate_name || '').toLowerCase().includes(q) ||
        (item.candidate_email || '').toLowerCase().includes(q) ||
        (item.course_title || '').toLowerCase().includes(q) ||
        (item.hiring_verdict || '').toLowerCase().includes(q)
      );
    });
  }, [interviewReports, interviewSearch]);

  // Statistics Computations
  const assignmentStats = useMemo(() => {
    const total = assignmentReports.length;
    const qualified = assignmentReports.filter((r) => r.qualifies_for_interview).length;
    const disqualified = total - qualified;
    const shortlisted = assignmentReports.filter((r) => r.interview_shortlisted === true).length;
    const notShortlisted = assignmentReports.filter((r) => r.interview_shortlisted === false).length;
    return { total, qualified, disqualified, shortlisted, notShortlisted };
  }, [assignmentReports]);

  const interviewStats = useMemo(() => {
    const total = interviewReports.length;
    const completed = interviewReports.filter((r) => r.status === 'completed').length;
    const avgScore =
      total > 0
        ? Math.round(
            interviewReports.reduce((acc, curr) => acc + (curr.interview_score || 0), 0) / total
          )
        : 0;
    const avgMins =
      total > 0
        ? (
            interviewReports.reduce((acc, curr) => acc + (curr.duration_minutes || 0), 0) / total
          ).toFixed(1)
        : '0.0';
    return { total, completed, avgScore, avgMins };
  }, [interviewReports]);

  return (
    <div className="admin-reports-s1" >
      
      {/* Page Header */}
      <div
        className="admin-reports-s2" 
      >
        <div>
          <div className="admin-reports-s3" >
            <div
              className="admin-reports-s4" 
            >
              <FileBarChart size={20} />
            </div>
            <h1 className="admin-reports-s5" >
              AI Evaluation & Performance Reports
            </h1>
          </div>
          <p className="admin-reports-s6" >
            Live assessment scoring, interview shortlist controls, and AI voice telemetry with Excel export.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="admin-reports-s7" >
          <button
            type="button"
            onClick={() => {
              fetchAssignmentReports();
              fetchInterviewReports();
            }}
            className="btn btn-secondary btn-sm admin-reports-s8"
           
            title="Refresh reports from MongoDB"
          >
            <RefreshCw size={14} className={assignmentsLoading || interviewsLoading ? 'animate-spin' : ''} />
            <span>Sync Live Data</span>
          </button>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div
        className="admin-reports-s9" 
      >
        <button
          type="button"
          onClick={() => setActiveTab('ASSIGNMENTS')}
          className="admin-reports-s10" style={{ background: activeTab === 'ASSIGNMENTS' ? 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' : 'transparent', color: activeTab === 'ASSIGNMENTS' ? '#ffffff' : 'var(--text-secondary)' }}
        >
          <Code2 size={16} />
          <span>AI Assignment Reports</span>
          <span
            className="admin-reports-s11" style={{ background: activeTab === 'ASSIGNMENTS' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.08)' }}
          >
            {assignmentReports.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INTERVIEWS')}
          className="admin-reports-s10" style={{ background: activeTab === 'INTERVIEWS' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'transparent', color: activeTab === 'INTERVIEWS' ? '#ffffff' : 'var(--text-secondary)' }}
        >
          <Mic size={16} />
          <span>AI Interview Reports</span>
          <span
            className="admin-reports-s11" style={{ background: activeTab === 'INTERVIEWS' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.08)' }}
          >
            {interviewReports.length}
          </span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: AI ASSIGNMENT REPORTS                              */}
      {/* ========================================================= */}
      {activeTab === 'ASSIGNMENTS' && (
        <div>
          {/* Summary Metric Cards */}
          <div
            className="admin-reports-s12" 
          >
            <Card className="admin-reports-s13" >
              <div className="admin-reports-s14" >Total Assignments</div>
              <div className="admin-reports-s15" >
                {assignmentStats.total}
              </div>
              <div className="admin-reports-s16" >Monitored candidate exams</div>
            </Card>

            <Card className="admin-reports-s17" >
              <div className="admin-reports-s14" >Qualified Candidates</div>
              <div className="admin-reports-s18" >
                {assignmentStats.qualified}
              </div>
              <div className="admin-reports-s19" >
                Score ≥ 50% benchmark
              </div>
            </Card>

            <Card className="admin-reports-s17" >
              <div className="admin-reports-s14" >Interview Shortlisted</div>
              <div className="admin-reports-s20" >
                {assignmentStats.shortlisted}
              </div>
              <div className="admin-reports-s21" >Ready for Voice Interview</div>
            </Card>

            <Card className="admin-reports-s17" >
              <div className="admin-reports-s14" >Not Shortlisted</div>
              <div className="admin-reports-s22" >
                {assignmentStats.notShortlisted}
              </div>
              <div className="admin-reports-s23" >Disqualified / score below 50%</div>
            </Card>
          </div>

          {/* Search, Filter & Export Bar */}
          <div
            className="admin-reports-s24" 
          >
            <div className="admin-reports-s25" >
              <Search
                size={16}
                className="admin-reports-s26" 
              />
              <input
                type="text"
                placeholder="Search candidate name, gmail, or course..."
                value={assignmentSearch}
                onChange={(e) => setAssignmentSearch(e.target.value)}
                className="admin-reports-s27" 
              />
            </div>

            <div className="admin-reports-s28" >
              {/* Dropdown Select with explicit high-contrast colors and dark color-scheme */}
              <select
                value={assignmentFilter}
                onChange={(e) => setAssignmentFilter(e.target.value)}
                className="custom-filter-select admin-reports-s29"
               
              >
                <option className="admin-reports-s30"  value="ALL">
                  All Statuses ({assignmentReports.length})
                </option>
                <option className="admin-reports-s31"  value="QUALIFIED">
                  ✓ Qualified Only (≥ 50%)
                </option>
                <option className="admin-reports-s32"  value="DISQUALIFIED">
                  ✗ Not Qualified (&lt; 50%)
                </option>
                <option className="admin-reports-s33"  value="SHORTLISTED">
                  ★ Interview Shortlisted
                </option>
                <option className="admin-reports-s34"  value="NOT_SHORTLISTED">
                  ⊘ Not Shortlisted
                </option>
              </select>

              <button
                type="button"
                onClick={handleExportAssignmentsToExcel}
                className="btn btn-secondary btn-sm admin-reports-s35"
               
              >
                <FileSpreadsheet size={15} color="#38bdf8" />
                <span>Export Assignment Excel (.xlsx)</span>
              </button>
            </div>
          </div>

          {/* Assignment Table */}
          <Card className="admin-reports-s36" >
            {assignmentsLoading ? (
              <div className="admin-reports-s37" >
                <Loader text="Loading AI assignment candidate reports..." />
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div className="admin-reports-s38" >
                <Code2 size={42} className="admin-reports-s39"  />
                <h3 className="admin-reports-s40" >No Assignment Reports Found</h3>
                <p className="admin-reports-s41" >
                  No candidate submissions match your current search or filter criteria.
                </p>
              </div>
            ) : (
              <div className="admin-reports-s42" >
                <table className="admin-reports-s43" >
                  <thead>
                    <tr
                      className="admin-reports-s44" 
                    >
                      <th className="admin-reports-s45" >Candidate</th>
                      <th className="admin-reports-s45" >Course Track</th>
                      <th className="admin-reports-s46" >Final Score</th>
                      <th className="admin-reports-s46" >Qualifies for Next Round</th>
                      <th className="admin-reports-s46" >Interview Status</th>
                      <th className="admin-reports-s47" >
                        Shortlist Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.map((report) => {
                      const actionKey = `${report.course_id}_${report.user_id}_${report.assignment_token}`;
                      const isRowBusy = decisionLoadingId === actionKey;
                      const isPassed = report.qualifies_for_interview;

                      return (
                        <tr
                          key={actionKey}
                          className="admin-reports-s48" 
                        >
                          {/* Candidate Username & Gmail */}
                          <td className="admin-reports-s45" >
                            <div className="admin-reports-s49" >{report.candidate_name}</div>
                            <div className="admin-reports-s50" >
                              {report.candidate_email}
                            </div>
                            {report.unique_code && (
                              <div className="admin-reports-s51" >
                                Passcode: <code>{report.unique_code}</code>
                              </div>
                            )}
                          </td>

                          {/* Course Track */}
                          <td className="admin-reports-s52" >
                            <div className="admin-reports-s53" >{report.course_title}</div>
                            <div className="admin-reports-s54" >
                              Status: <span className="admin-reports-s55" >{report.status}</span>
                            </div>
                          </td>

                          {/* Final Score */}
                          <td className="admin-reports-s46" >
                            <div
                              className="admin-reports-s56" style={{ background: isPassed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)', color: isPassed ? '#10b981' : '#f43f5e', border: isPassed ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)' }}
                            >
                              <span>{report.final_score}%</span>
                            </div>
                          </td>

                          {/* Qualifies for Next Round */}
                          <td className="admin-reports-s46" >
                            {isPassed ? (
                              <span
                                className="admin-reports-s57" 
                              >
                                <CheckCircle size={13} color="#34d399" />
                                <span>Qualifies (Score ≥ 50%)</span>
                              </span>
                            ) : (
                              <span
                                className="admin-reports-s58" 
                              >
                                <XCircle size={13} color="#fb7185" />
                                <span>Not Qualified (&lt; 50%)</span>
                              </span>
                            )}
                          </td>

                          {/* Current Interview Decision Status */}
                          <td className="admin-reports-s46" >
                            {report.interview_shortlisted === true ? (
                              <span
                                className="admin-reports-s59" 
                              >
                                <Sparkles size={12} color="#38bdf8" />
                                <span>Shortlisted for Interview</span>
                              </span>
                            ) : report.interview_shortlisted === false ? (
                              <span
                                className="admin-reports-s60" 
                              >
                                <UserX size={12} color="#fb923c" />
                                <span>Not Shortlisted</span>
                              </span>
                            ) : (
                              <span
                                className="admin-reports-s61" 
                              >
                                <Clock size={12} color="#fcd34d" />
                                <span>Pending Decision</span>
                              </span>
                            )}
                          </td>

                          {/* The Two Requested Action Buttons: Interview Shortlisted & Not Shortlisted (Stacked) */}
                          <td className="admin-reports-s46" >
                            <div className="admin-reports-s62" >
                              {/* 1) Interview Shortlisted Button */}
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() => handleUpdateDecision(report, 'shortlisted')}
                                title="Mark candidate as shortlisted for next AI Interview round"
                                className="btn btn-sm admin-reports-s63"
                                style={{ color: report.interview_shortlisted === true ? '#ffffff' : '#34d399', background:
                                    report.interview_shortlisted === true
                                      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                      : 'rgba(16, 185, 129, 0.12)', borderColor:
                                    report.interview_shortlisted === true
                                      ? '#10b981'
                                      : 'rgba(16, 185, 129, 0.4)' }}
                              >
                                <UserCheck size={13} color={report.interview_shortlisted === true ? '#fff' : '#34d399'} />
                                <span>Interview Shortlisted</span>
                              </button>

                              {/* 2) Not Shortlisted Button */}
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() => handleUpdateDecision(report, 'not_shortlisted')}
                                title="Mark candidate as not shortlisted for the interview round"
                                className="btn btn-sm admin-reports-s63"
                                style={{ color: report.interview_shortlisted === false ? '#ffffff' : '#fb7185', background:
                                    report.interview_shortlisted === false
                                      ? 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)'
                                      : 'rgba(244, 63, 94, 0.12)', borderColor:
                                    report.interview_shortlisted === false
                                      ? '#f43f5e'
                                      : 'rgba(244, 63, 94, 0.4)' }}
                              >
                                <UserX size={13} color={report.interview_shortlisted === false ? '#fff' : '#fb7185'} />
                                <span>Not Shortlisted</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: AI INTERVIEW REPORTS                               */}
      {/* ========================================================= */}
      {activeTab === 'INTERVIEWS' && (
        <div>
          {/* Summary Metric Cards */}
          <div
            className="admin-reports-s12" 
          >
            <Card className="admin-reports-s13" >
              <div className="admin-reports-s14" >Total Interviews</div>
              <div className="admin-reports-s15" >
                {interviewStats.total}
              </div>
              <div className="admin-reports-s16" >
                {interviewStats.completed} completed sessions
              </div>
            </Card>

            <Card className="admin-reports-s17" >
              <div className="admin-reports-s14" >Avg Completion Time</div>
              <div className="admin-reports-s20" >
                {interviewStats.avgMins} <span className="admin-reports-s64" >mins</span>
              </div>
              <div className="admin-reports-s21" >Per completed interview</div>
            </Card>

            <Card className="admin-reports-s17" >
              <div className="admin-reports-s14" >Average Interview Score</div>
              <div className="admin-reports-s18" >
                {interviewStats.avgScore}%
              </div>
              <div className="admin-reports-s19" >AI voice & technical rating</div>
            </Card>

            <Card className="admin-reports-s17" >
              <div className="admin-reports-s14" >Excel Telemetry Export</div>
              <div className="admin-reports-s65" >
                One-Click Export
              </div>
              <div className="admin-reports-s16" >
                Full candidate spreadsheet (.xlsx)
              </div>
            </Card>
          </div>

          {/* Search & THE REQUESTED EXCEL DOWNLOAD BUTTON */}
          <div
            className="admin-reports-s24" 
          >
            <div className="admin-reports-s25" >
              <Search
                size={16}
                className="admin-reports-s26" 
              />
              <input
                type="text"
                placeholder="Search candidate name, email, or course..."
                value={interviewSearch}
                onChange={(e) => setInterviewSearch(e.target.value)}
                className="admin-reports-s66" 
              />
            </div>

            {/* THE REQUESTED DOWNLOAD EXCEL BUTTON */}
            <button
              type="button"
              onClick={handleExportInterviewsToExcel}
              className="btn btn-primary btn-sm admin-reports-s67"
             
              title="Download all interview candidate records as an Excel file (.xlsx)"
            >
              <Download size={16} />
              <span>Download Excel File (.xlsx)</span>
            </button>
          </div>

          {/* Interview Table */}
          <Card className="admin-reports-s36" >
            {interviewsLoading ? (
              <div className="admin-reports-s37" >
                <Loader text="Loading AI interview candidate reports..." />
              </div>
            ) : filteredInterviews.length === 0 ? (
              <div className="admin-reports-s38" >
                <Mic size={42} className="admin-reports-s68"  />
                <h3 className="admin-reports-s40" >No Interview Reports Found</h3>
                <p className="admin-reports-s41" >
                  Candidate AI voice interviews will appear here once candidates attend their scheduled interview.
                </p>
              </div>
            ) : (
              <div className="admin-reports-s42" >
                <table className="admin-reports-s43" >
                  <thead>
                    <tr
                      className="admin-reports-s44" 
                    >
                      <th className="admin-reports-s45" >Candidate</th>
                      <th className="admin-reports-s45" >Course Track</th>
                      <th className="admin-reports-s46" >Duration (Minutes)</th>
                      <th className="admin-reports-s46" >Interview Score</th>
                      <th className="admin-reports-s46" >Hiring Verdict</th>
                      <th className="admin-reports-s46" >Status</th>
                      <th className="admin-reports-s69" >Scorecard</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInterviews.map((intv) => {
                      const isHigh = (intv.interview_score || 0) >= 50.0;
                      return (
                        <tr
                          key={intv.id || intv.interview_token}
                          className="admin-reports-s48" 
                        >
                          {/* Candidate Username & Email */}
                          <td className="admin-reports-s45" >
                            <div className="admin-reports-s49" >{intv.candidate_name}</div>
                            <div className="admin-reports-s50" >
                              {intv.candidate_email}
                            </div>
                          </td>

                          {/* Course Track */}
                          <td className="admin-reports-s52" >
                            <div className="admin-reports-s53" >{intv.course_title}</div>
                          </td>

                          {/* How many minutes to complete the interview */}
                          <td className="admin-reports-s46" >
                            <div
                              className="admin-reports-s70" 
                            >
                              <Clock size={13} color="#38bdf8" />
                              <span>{intv.duration_minutes || 0} mins</span>
                            </div>
                          </td>

                          {/* Interview Score */}
                          <td className="admin-reports-s46" >
                            <div
                              className="admin-reports-s56" style={{ background: isHigh ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)', color: isHigh ? '#10b981' : '#f43f5e', border: isHigh ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)' }}
                            >
                              <span>{intv.interview_score}%</span>
                            </div>
                          </td>

                          {/* Hiring Verdict */}
                          <td className="admin-reports-s46" >
                            <span
                              className="admin-reports-s71" style={{ background:
                                  intv.hiring_verdict?.toLowerCase().includes('hire') || intv.hiring_verdict?.toLowerCase().includes('strong') || isHigh
                                    ? 'rgba(16, 185, 129, 0.15)'
                                    : 'rgba(245, 158, 11, 0.15)', color:
                                  intv.hiring_verdict?.toLowerCase().includes('hire') || intv.hiring_verdict?.toLowerCase().includes('strong') || isHigh
                                    ? '#10b981'
                                    : '#fcd34d' }}
                            >
                              {intv.hiring_verdict || 'Evaluation Complete'}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="admin-reports-s46" >
                            <span
                              className="admin-reports-s72" style={{ color: intv.status === 'completed' ? '#38bdf8' : '#fcd34d' }}
                            >
                              {intv.status}
                            </span>
                          </td>

                          {/* View Detailed Scorecard */}
                          <td className="admin-reports-s69" >
                            <button
                              type="button"
                              onClick={() => setSelectedInterviewModal(intv)}
                              className="btn btn-secondary btn-sm admin-reports-s73"
                             
                            >
                              <span>View Report</span>
                              <ChevronRight size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Modal: Detailed Interview Report Scorecard */}
      {selectedInterviewModal && (
        <Modal
          isOpen={Boolean(selectedInterviewModal)}
          onClose={() => setSelectedInterviewModal(null)}
          title={`AI Interview Report: ${selectedInterviewModal.candidate_name}`}
          maxWidth="700px"
        >
          <div>
            {/* Header Banner */}
            <div
              className="admin-reports-s74" 
            >
              <div>
                <div className="admin-reports-s75" >
                  {selectedInterviewModal.candidate_name}
                </div>
                <div className="admin-reports-s76" >{selectedInterviewModal.candidate_email}</div>
                <div className="admin-reports-s77" >
                  Course: <strong className="admin-reports-s78" >{selectedInterviewModal.course_title}</strong>
                </div>
              </div>
              <div className="admin-reports-s79" >
                <div className="admin-reports-s80" >
                  {selectedInterviewModal.interview_score}%
                </div>
                <div className="admin-reports-s81" >
                  Duration: {selectedInterviewModal.duration_minutes} mins
                </div>
              </div>
            </div>

            {/* Scorecard Competencies */}
            <div
              className="admin-reports-s82" 
            >
              <div className="admin-reports-s83" >
                <div className="admin-reports-s84" >Technical</div>
                <div className="admin-reports-s85" >
                  {selectedInterviewModal.technical_score}%
                </div>
              </div>

              <div className="admin-reports-s83" >
                <div className="admin-reports-s84" >Communication</div>
                <div className="admin-reports-s86" >
                  {selectedInterviewModal.communication_score}%
                </div>
              </div>

              <div className="admin-reports-s83" >
                <div className="admin-reports-s84" >Problem Solving</div>
                <div className="admin-reports-s87" >
                  {selectedInterviewModal.problem_solving_score}%
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            {selectedInterviewModal.executive_summary && (
              <div className="admin-reports-s88" >
                <div className="admin-reports-s89" >
                  AI Executive Evaluation Summary:
                </div>
                <div
                  className="admin-reports-s90" 
                >
                  {selectedInterviewModal.executive_summary}
                </div>
              </div>
            )}

            {/* Key Strengths & Growth Areas */}
            <div className="admin-reports-s91" >
              <div>
                <div className="admin-reports-s92" >
                  Key Strengths:
                </div>
                <ul className="admin-reports-s93" >
                  {(selectedInterviewModal.key_strengths || []).map((s, idx) => (
                    <li key={idx} className="admin-reports-s94" >{s}</li>
                  ))}
                  {(!selectedInterviewModal.key_strengths || selectedInterviewModal.key_strengths.length === 0) && (
                    <li>Demonstrated foundational readiness.</li>
                  )}
                </ul>
              </div>

              <div>
                <div className="admin-reports-s95" >
                  Growth Recommendations:
                </div>
                <ul className="admin-reports-s93" >
                  {(selectedInterviewModal.growth_recommendations || []).map((r, idx) => (
                    <li key={idx} className="admin-reports-s94" >{r}</li>
                  ))}
                  {(!selectedInterviewModal.growth_recommendations || selectedInterviewModal.growth_recommendations.length === 0) && (
                    <li>Deepen real-time system architecture articulation.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="admin-reports-s96" >
              <Button variant="secondary" onClick={() => setSelectedInterviewModal(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminReports;
