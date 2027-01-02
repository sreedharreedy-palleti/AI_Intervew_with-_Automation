import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { courseApi } from "../../../api/courseApi";
import { jobsApi } from "../../../api/jobsApi";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Button from "../../../components/common/react/Button";
import AdminSkeleton from "../../../components/common/react/AdminSkeleton";
import Modal from "../../../components/common/react/Modal";
import CourseEnrollModal from "../../enrollment/react/CourseEnrollModal";
import {
  BookOpen,
  Briefcase,
  Building2,
  MapPin,
  ExternalLink,
  Clock,
  User,
  Users,
  Search,
  Sparkles,
  CheckCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import "../css/CourseCatalog.css";

const CourseCatalog = () => {
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobsPage, setJobsPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [authPromptCourse, setAuthPromptCourse] = useState(null);
  const [selectedJobDetail, setSelectedJobDetail] = useState(null);
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);

  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // If user searched admin in URL (e.g. localhost:5173/courses?search=admin or ?admin or ?q=admin)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search') || params.get('q') || '';
    if (params.has('admin') || searchParam.toLowerCase().includes('admin')) {
      navigate('/admin');
    } else if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [location.search, navigate]);

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const data = await courseApi.getCourses();
      setCourses(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load courses catalog');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchJobs = useCallback(async (queryText = '') => {
    setJobsLoading(true);
    try {
      const term = (queryText || '').trim() || 'react';
      const res = await jobsApi.getJobs({ search: term, limit: 90 });
      setJobsPage(1);
      setJobs(res?.jobs || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load live jobs');
    } finally {
      setJobsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'jobs' && jobs.length === 0) {
      fetchJobs(searchQuery);
    }
  };

  const handleEnrollSuccess = () => {
    fetchCourses();
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      const q = searchQuery.trim().toLowerCase();
      if (q === 'admin' || q === '/admin') {
        navigate('/admin');
      } else if (activeTab === 'jobs') {
        fetchJobs(searchQuery);
      }
    }
  };

  const JOBS_PER_PAGE = 9;

  const filteredJobs = jobs.filter((job) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (job.title || '').toLowerCase().includes(q) ||
      (job.company_name || '').toLowerCase().includes(q) ||
      (job.location || '').toLowerCase().includes(q) ||
      (job.tags || []).some((t) => String(t).toLowerCase().includes(q))
    );
  });

  const totalJobPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const safeJobsPage = Math.min(jobsPage, totalJobPages);
  const paginatedJobs = filteredJobs.slice(
    (safeJobsPage - 1) * JOBS_PER_PAGE,
    safeJobsPage * JOBS_PER_PAGE
  );

  const getJobPageNumbers = () => {
    if (totalJobPages <= 5) {
      return Array.from({ length: totalJobPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (safeJobsPage > 3) pages.push('...');
    const start = Math.max(2, safeJobsPage - 1);
    const end = Math.min(totalJobPages - 1, safeJobsPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (safeJobsPage < totalJobPages - 2) pages.push('...');
    pages.push(totalJobPages);
    return pages;
  };

  // Filter courses by search
  const filteredCourses = courses.filter((course) => {
    return (
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const getLevelVariant = (level) => {
    const l = level?.toLowerCase();
    if (l === 'beginner') return 'success';
    if (l === 'intermediate') return 'warning';
    if (l === 'advanced') return 'danger';
    return 'primary';
  };

  return (
    <div className="page-wrapper course-catalog-s1">
      <div className="app-container">
        {/* Hero Section */}
        <section
          className="course-catalog-s2" 
        >
          <div
            className="course-catalog-s3" 
          >
            <Sparkles size={15} />
            <span>AI-Driven Technical Assessment & Interview Tracks</span>
          </div>

          <h1
            className="course-catalog-s4" 
          >
            Advance Your Career with{' '}
            <span className="gradient-text">Intelligent Tracks</span>
          </h1>

          <p
            className="course-catalog-s5" 
          >
            Explore high-impact engineering courses. Upload your resume for real-time ATS scoring
            and unlock AI-powered interview evaluations.
          </p>

          {/* Search Bar */}
          <div
            className="glass-panel course-catalog-s6"
           
          >
            {/* Search Input */}
            <div
              className="course-catalog-s7" 
            >
              <Search size={18} color="var(--text-muted)" className="course-catalog-s8"  />
              <input
                type="text"
                placeholder={
                  activeTab === 'jobs'
                    ? 'Search jobs by title, company, location, or skill...'
                    : 'Search courses, skills, or instructors...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="course-catalog-s9" 
              />
            </div>
          </div>
        </section>

        {/* Two-Box Hub Switcher: Jobs & Courses */}
        <div className="user-hub-switcher">
          <button
            type="button"
            onClick={() => handleSelectTab('jobs')}
            className={`user-hub-box ${activeTab === 'jobs' ? 'user-hub-box--active' : ''}`}
          >
            <div className="user-hub-icon">
              <Briefcase size={22} />
            </div>
            <div>
              <div className="user-hub-title">Jobs</div>
              <div className="user-hub-sub">
                {jobs.length > 0 ? `${jobs.length} live openings loaded` : 'Explore live tech & remote jobs'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('courses')}
            className={`user-hub-box ${activeTab === 'courses' ? 'user-hub-box--active' : ''}`}
          >
            <div className="user-hub-icon">
              <BookOpen size={22} />
            </div>
            <div>
              <div className="user-hub-title">Courses</div>
              <div className="user-hub-sub">
                {courses.length} AI-evaluated technical tracks
              </div>
            </div>
          </button>
        </div>

        {/* Active Content: Jobs or Courses */}
        {activeTab === 'jobs' ? (
          jobsLoading ? (
            <AdminSkeleton variant="cards" showHeader={false} metricsCount={0} showFilterBar={false} rows={3} />
          ) : filteredJobs.length === 0 ? (
            <div className="glass-panel course-catalog-s10">
              <Briefcase size={48} color="var(--text-muted)" className="course-catalog-s11" />
              <h3 className="course-catalog-s12">No Jobs Found</h3>
              <p className="course-catalog-s13">
                Try searching a different skill or keyword and press Enter to fetch live jobs.
              </p>
            </div>
          ) : (
          <>
            <div className="grid-cards">
              {paginatedJobs.map((job) => {
                const basicSummary =
                  job.tags && job.tags.length > 0
                    ? job.tags.slice(0, 5).join(', ')
                    : (job.description || '').slice(0, 110) + ((job.description || '').length > 110 ? '...' : '');
                return (
                  <Card
                    key={job.slug || job.url}
                    className="course-catalog-s14 course-card-clickable"
                    onClick={() => {
                      if (!isAuthenticated) {
                        setAuthPromptCourse({ title: job.title });
                      } else {
                        setSelectedJobDetail(job);
                      }
                    }}
                  >
                    <div>
                      <div className="course-catalog-s15">
                        <Badge variant={job.remote ? 'success' : 'primary'}>
                          {job.remote ? 'Remote' : 'Onsite'}
                        </Badge>
                        {job.job_types?.[0] && (
                          <Badge variant="warning">{job.job_types[0]}</Badge>
                        )}
                      </div>

                      <h3 className="course-catalog-s16">{job.title}</h3>

                      <p className="course-catalog-s17">{basicSummary}</p>
                    </div>

                    <div>
                      <div className="course-catalog-s18">
                        <div className="course-catalog-s19">
                          <Building2 size={14} color="var(--primary)" />
                          <span>{job.company_name}</span>
                        </div>
                        {job.location && (
                          <div className="course-catalog-s19">
                            <MapPin size={14} color="#06b6d4" />
                            <span>{job.location}</span>
                          </div>
                        )}
                      </div>

                      <div className="course-catalog-s20" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isAuthenticated) {
                              setAuthPromptCourse({ title: job.title });
                            } else {
                              setSelectedJobDetail(job);
                            }
                          }}
                          className="btn btn-secondary btn-sm course-catalog-s21"
                        >
                          <span>Details</span>
                        </button>

                        <Button
                          variant="primary"
                          size="sm"
                          className="course-catalog-s23"
                          icon={<Sparkles size={14} />}
                          onClick={() => {
                            if (!isAuthenticated) {
                              setAuthPromptCourse({ title: job.title });
                            } else {
                              setSelectedJobForApply(job);
                            }
                          }}
                        >
                          Apply with Resume
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {totalJobPages > 1 && (
              <div className="jobs-pagination-wrap">
                <div className="jobs-pagination-bar">
                  <button
                    type="button"
                    className="jobs-page-btn"
                    disabled={safeJobsPage <= 1}
                    onClick={() => setJobsPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous jobs page"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {getJobPageNumbers().map((item, idx) =>
                    item === '...' ? (
                      <span key={`el-${idx}`} className="jobs-page-ellipsis">
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setJobsPage(item)}
                        className={`jobs-page-btn ${safeJobsPage === item ? 'jobs-page-btn--active' : ''}`}
                      >
                        {item}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    className="jobs-page-btn"
                    disabled={safeJobsPage >= totalJobPages}
                    onClick={() => setJobsPage((p) => Math.min(totalJobPages, p + 1))}
                    aria-label="Next jobs page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
          )
        ) : isLoading ? (
          <AdminSkeleton variant="cards" showHeader={false} metricsCount={0} showFilterBar={false} rows={3} />
        ) : filteredCourses.length === 0 ? (
          <div
            className="glass-panel course-catalog-s10"
           
          >
            <BookOpen size={48} color="var(--text-muted)" className="course-catalog-s11"  />
            <h3 className="course-catalog-s12" >No Courses Found</h3>
            <p className="course-catalog-s13" >
              {searchQuery
                ? 'Try adjusting your search criteria.'
                : 'No courses are currently available. Check back soon or create one in the Admin portal!'}
            </p>
          </div>
        ) : (
          <div className="grid-cards">
            {filteredCourses.map((course) => (
              <Card
                key={course.id}
                className="course-catalog-s14 course-card-clickable"
                onClick={() => {
                  if (!isAuthenticated) {
                    setAuthPromptCourse(course);
                  }
                }}
              >
                {/* Course Header */}
                <div>
                  <div
                    className="course-catalog-s15" 
                  >
                    <Badge variant={getLevelVariant(course.level)}>{course.level}</Badge>
                    {course.is_enrolled && (
                      <Badge variant="success" className="animate-fade-in">
                        <CheckCircle size={12} />
                        <span>Enrolled</span>
                      </Badge>
                    )}
                  </div>

                  <h3
                    className="course-catalog-s16" 
                  >
                    {course.title}
                  </h3>

                  <p
                    className="course-catalog-s17" 
                  >
                    {course.description}
                  </p>
                </div>

                {/* Course Meta Info */}
                <div>
                  <div
                    className="course-catalog-s18" 
                  >
                    <div className="course-catalog-s19" >
                      <User size={14} color="var(--primary)" />
                      <span>{course.instructor}</span>
                    </div>

                    <div className="course-catalog-s19" >
                      <Clock size={14} color="#06b6d4" />
                      <span>{course.duration_weeks} Weeks</span>
                    </div>

                    <div className="course-catalog-s19" >
                      <Users size={14} color="#10b981" />
                      <span>{course.enrolled_count} Enrolled</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="course-catalog-s20" onClick={(e) => e.stopPropagation()}>
                    {isAuthenticated ? (
                      <Link
                        to={`/courses/${course.id}`}
                        className="btn btn-secondary btn-sm course-catalog-s21"
                      >
                        <span>Details</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAuthPromptCourse(course)}
                        className="btn btn-secondary btn-sm course-catalog-s21"
                      >
                        <span>Details</span>
                      </button>
                    )}

                    {course.is_enrolled ? (
                      <Link
                        to="/my-enrollments"
                        className="btn btn-outline btn-sm course-catalog-s22"
                      >
                        <CheckCircle size={14} />
                        <span>View Status</span>
                      </Link>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        className="course-catalog-s23"
                        onClick={() => {
                          if (!isAuthenticated) {
                            setAuthPromptCourse(course);
                          } else {
                            setSelectedCourseForEnroll(course);
                          }
                        }}
                        icon={<Sparkles size={14} />}
                      >
                        Apply with Resume
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

      {/* Job Details Modal (Authenticated Users) */}
      <Modal
        isOpen={Boolean(selectedJobDetail)}
        onClose={() => setSelectedJobDetail(null)}
        title={selectedJobDetail?.title || 'Job Details'}
        maxWidth="620px"
      >
        {selectedJobDetail && (
          <div className="job-detail-modal-body">
            <div className="job-detail-modal-meta">
              <span className="course-catalog-s19">
                <Building2 size={14} color="var(--primary)" />
                <span>{selectedJobDetail.company_name}</span>
              </span>
              {selectedJobDetail.location && (
                <span className="course-catalog-s19">
                  <MapPin size={14} color="#06b6d4" />
                  <span>{selectedJobDetail.location}</span>
                </span>
              )}
              <Badge variant={selectedJobDetail.remote ? 'success' : 'primary'}>
                {selectedJobDetail.remote ? 'Remote' : 'Onsite'}
              </Badge>
            </div>
            {selectedJobDetail.tags && selectedJobDetail.tags.length > 0 && (
              <div className="job-tags-row">
                {selectedJobDetail.tags.map((tag) => (
                  <span key={tag} className="job-tag-chip">{tag}</span>
                ))}
              </div>
            )}
            <div className="job-sections-container">
              {selectedJobDetail.sections ? (
                <>
                  {selectedJobDetail.sections.about?.length > 0 && (
                    <div className="job-section-card">
                      <div className="job-section-heading">About</div>
                      <div className="job-section-list">
                        {selectedJobDetail.sections.about.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedJobDetail.sections.skills?.length > 0 && (
                    <div className="job-section-card">
                      <div className="job-section-heading">Skills</div>
                      <div className="job-tags-row">
                        {selectedJobDetail.sections.skills.map((sk, i) => (
                          <span key={i} className="job-tag-chip">{sk}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedJobDetail.sections.experience?.length > 0 && (
                    <div className="job-section-card">
                      <div className="job-section-heading">Experience &amp; Qualifications</div>
                      <div className="job-section-list">
                        {selectedJobDetail.sections.experience.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedJobDetail.sections.responsibilities?.length > 0 && (
                    <div className="job-section-card">
                      <div className="job-section-heading">Responsibilities</div>
                      <div className="job-section-list">
                        {selectedJobDetail.sections.responsibilities.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedJobDetail.sections.benefits?.length > 0 && (
                    <div className="job-section-card">
                      <div className="job-section-heading">Benefits &amp; Perks</div>
                      <div className="job-section-list">
                        {selectedJobDetail.sections.benefits.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedJobDetail.sections.other?.length > 0 && (
                    <div className="job-section-card">
                      <div className="job-section-heading">Additional Details</div>
                      <div className="job-section-list">
                        {selectedJobDetail.sections.other.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="job-detail-modal-desc">
                  {selectedJobDetail.description}
                </div>
              )}
            </div>
            <div className="auth-prompt-actions">
              <Button variant="secondary" onClick={() => setSelectedJobDetail(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                icon={<Sparkles size={14} />}
                onClick={() => {
                  const targetJob = selectedJobDetail;
                  setSelectedJobDetail(null);
                  setSelectedJobForApply(targetJob);
                }}
              >
                Apply with Resume
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Login / Register Prompt Modal for Guests */}
      <Modal
        isOpen={Boolean(authPromptCourse)}
        onClose={() => setAuthPromptCourse(null)}
        title="Sign In or Register to Continue"
        maxWidth="440px"
      >
        <div className="auth-prompt-body">
          <p className="auth-prompt-desc">
            Please login or register an account to access{' '}
            <strong>{authPromptCourse?.title || 'this course'}</strong> and apply with your resume.
          </p>
          <div className="auth-prompt-actions">
            <Button
              variant="secondary"
              onClick={() => {
                setAuthPromptCourse(null);
                navigate('/login');
              }}
            >
              Login
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setAuthPromptCourse(null);
                navigate('/register');
              }}
            >
              Register
            </Button>
          </div>
        </div>
      </Modal>

        {/* Modal for AI ATS Job Application */}
        {selectedJobForApply && (
          <CourseEnrollModal
            isOpen={!!selectedJobForApply}
            onClose={() => setSelectedJobForApply(null)}
            job={selectedJobForApply}
          />
        )}

        {/* Modal for AI ATS Enrollment */}
        {selectedCourseForEnroll && (
          <CourseEnrollModal
            isOpen={!!selectedCourseForEnroll}
            onClose={() => setSelectedCourseForEnroll(null)}
            course={selectedCourseForEnroll}
            onEnrollSuccess={handleEnrollSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default CourseCatalog;
