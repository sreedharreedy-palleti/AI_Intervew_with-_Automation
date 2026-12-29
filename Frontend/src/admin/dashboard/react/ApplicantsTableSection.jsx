import React from 'react';
import { Link } from 'react-router-dom';
import { Search, GraduationCap, CheckCircle, XCircle, Clock, FileText, ExternalLink } from 'lucide-react';
import { formatDate, getResumeUrl } from "../../../utils/formatters";
import "../css/ApplicantsTableSection.css";

const ApplicantsTableSection = ({
  filteredApplicants,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  totalEnrollments,
  totalShortlisted,
  totalRejected,
  isShortlisted,
  isRejected,
}) => {
  return (
    <div>
      {/* Search and Filters */}
      <div
        className="applicants-table-section-s1" 
      >
        <div className="applicants-table-section-s2" >
          <Search size={15} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search by candidate name, email, course title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="applicants-table-section-s3" 
          />
        </div>

        <div className="applicants-table-section-s4" >
          {[
            { id: 'ALL', label: `All (${totalEnrollments})` },
            { id: 'SHORTLISTED', label: `Shortlisted (${totalShortlisted})` },
            { id: 'NOT_SHORTLISTED', label: `Not Shortlisted (${totalRejected})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className="applicants-table-section-s5" style={{ background: statusFilter === tab.id ? 'rgba(99, 102, 241, 0.25)' : 'transparent', color: statusFilter === tab.id ? '#818cf8' : 'var(--text-muted)', border: statusFilter === tab.id ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Enrolled Applicants Table */}
      {filteredApplicants.length === 0 ? (
        <p className="applicants-table-section-s6" >
          {searchQuery || statusFilter !== 'ALL'
            ? 'No candidates found matching the selected filter.'
            : 'No course enrollments found yet.'}
        </p>
      ) : (
        <div className="applicants-table-section-s7" >
          <table className="applicants-table-section-s8" >
            <thead>
              <tr className="applicants-table-section-s9" >
                <th className="applicants-table-section-s10" >Candidate</th>
                <th className="applicants-table-section-s10" >Enrolled Course</th>
                <th className="applicants-table-section-s10" >College / University</th>
                <th className="applicants-table-section-s10" >ATS Match</th>
                <th className="applicants-table-section-s10" >Shortlist Status</th>
                <th className="applicants-table-section-s10" >Date</th>
                <th className="applicants-table-section-s11" >Resume</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplicants.map((student, idx) => {
                const shortlisted = isShortlisted(student);
                const rejected = isRejected(student);

                return (
                  <tr key={`${student.course_id}-${student.user_id}-${idx}`} className="applicants-table-section-s12" >
                    {/* Candidate info */}
                    <td className="applicants-table-section-s13" >
                      <div className="applicants-table-section-s14" >{student.name}</div>
                      <div className="applicants-table-section-s15" >{student.email}</div>
                    </td>

                    {/* Course title */}
                    <td className="applicants-table-section-s13" >
                      <Link
                        to={`/admin/courses/${student.course_id}/roster`}
                        className="applicants-table-section-s16" 
                      >
                        {student.course_title}
                      </Link>
                    </td>

                    {/* College */}
                    <td className="applicants-table-section-s17" >
                      <div className="applicants-table-section-s18" >
                        <GraduationCap size={14} color="#818cf8" />
                        <span>{student.college || 'N/A'}</span>
                      </div>
                      {student.year && (
                        <div className="applicants-table-section-s19" >
                          Class of {student.year}
                        </div>
                      )}
                    </td>

                    {/* ATS Score */}
                    <td className="applicants-table-section-s13" >
                      {student.ats_score != null ? (
                        <div>
                          <span
                            className="applicants-table-section-s20" style={{ color: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                          >
                            {student.ats_score}%
                          </span>
                          <div
                            className="applicants-table-section-s21" 
                          >
                            <div
                              className="applicants-table-section-s22" style={{ width: `${Math.min(100, student.ats_score)}%`, background: student.ats_score >= 70 ? '#10b981' : '#f43f5e' }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="applicants-table-section-s23" >Pending</span>
                      )}
                    </td>

                    {/* Shortlist Status */}
                    <td className="applicants-table-section-s13" >
                      {shortlisted ? (
                        <div
                          className="applicants-table-section-s24" 
                        >
                          <CheckCircle size={13} color="#10b981" />
                          <span>Shortlisted</span>
                        </div>
                      ) : rejected ? (
                        <div
                          className="applicants-table-section-s25" 
                        >
                          <XCircle size={13} color="#f43f5e" />
                          <span>Not Shortlisted</span>
                        </div>
                      ) : (
                        <div
                          className="applicants-table-section-s26" 
                        >
                          <Clock size={13} color="#f59e0b" />
                          <span>Under Review</span>
                        </div>
                      )}
                    </td>

                    {/* Date */}
                    <td className="applicants-table-section-s27" >
                      {formatDate(student.enrolled_at)}
                    </td>

                    {/* Resume Link */}
                    <td className="applicants-table-section-s28" >
                      {student.resume_path ? (
                        <a
                          href={getResumeUrl(student.resume_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm applicants-table-section-s29"
                         
                        >
                          <FileText size={13} />
                          <span>Resume</span>
                          <ExternalLink size={11} />
                        </a>
                      ) : (
                        <span className="applicants-table-section-s30" >No file</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ApplicantsTableSection;
