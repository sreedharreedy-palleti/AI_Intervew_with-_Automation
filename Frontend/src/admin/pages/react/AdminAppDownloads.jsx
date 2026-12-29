import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from "../../../api/adminApi";
import { useToast } from "../../../hooks/useToast";
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import Loader from "../../../components/common/react/Loader";
import {
  Download,
  Laptop,
  Search,
  RefreshCw,
  Clock,
  ArrowLeft,
  CheckCircle,
  Users,
  Monitor,
  Activity,
  FileDown,
} from 'lucide-react';
import { formatDate } from "../../../utils/formatters";
import "../css/AdminAppDownloads.css";

const AdminAppDownloads = () => {
  const [downloads, setDownloads] = useState([]);
  const [totalDownloads, setTotalDownloads] = useState(0);
  const [uniqueUsersCount, setUniqueUsersCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toast = useToast();

  const fetchDownloads = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    try {
      const res = await adminApi.getAppDownloads();
      setDownloads(res?.downloads || []);
      setTotalDownloads(res?.total_downloads || 0);
      setUniqueUsersCount(res?.unique_users_count || 0);
    } catch (err) {
      console.error('Failed to fetch desktop app downloads:', err);
      toast.error('Failed to load desktop application downloads');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDownloads();
  }, [fetchDownloads]);

  const filteredDownloads = downloads.filter((dl) => {
    const q = searchQuery.toLowerCase();
    return (
      (dl.name || '').toLowerCase().includes(q) ||
      (dl.email || '').toLowerCase().includes(q) ||
      (dl.course_title || '').toLowerCase().includes(q) ||
      (dl.ip_address || '').toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return <Loader text="Fetching Windows desktop application download logs from MongoDB..." />;
  }

  return (
    <div className="animate-fade-in admin-app-downloads-s1">
      {/* Page Header */}
      <div
        className="admin-app-downloads-s2" 
      >
        <div>
          <div className="admin-app-downloads-s3" >
            <Link
              to="/admin/dashboard"
              className="admin-app-downloads-s4" 
            >
              <ArrowLeft size={14} />
              <span>Dashboard Overview</span>
            </Link>
          </div>
          <div className="admin-app-downloads-s5" >
            <div
              className="admin-app-downloads-s6" 
            >
              <Download size={22} />
            </div>
            <div>
              <h1 className="admin-app-downloads-s7" >
                Windows Desktop App Downloads
              </h1>
              <p className="admin-app-downloads-s8" >
                Real-time list of candidates who downloaded the official <code>AIAssignmentSetup.exe</code> installer.
              </p>
            </div>
          </div>
        </div>

        <div className="admin-app-downloads-s9" >
          <button
            onClick={() => fetchDownloads(true)}
            disabled={isRefreshing}
            className="admin-app-downloads-s10" 
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Telemetry'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div
        className="admin-app-downloads-s11" 
      >
        <Card elevated className="admin-app-downloads-s12" >
          <div className="admin-app-downloads-s13" >
            <span className="admin-app-downloads-s14" >Total App Downloads</span>
            <div className="admin-app-downloads-s15" >
              <Download size={18} />
            </div>
          </div>
          <div className="admin-app-downloads-s16" >
            {totalDownloads}
          </div>
          <div className="admin-app-downloads-s17" >
            All installer download actions
          </div>
        </Card>

        <Card elevated className="admin-app-downloads-s18" >
          <div className="admin-app-downloads-s13" >
            <span className="admin-app-downloads-s14" >Unique Candidates</span>
            <div className="admin-app-downloads-s19" >
              <Users size={18} />
            </div>
          </div>
          <div className="admin-app-downloads-s20" >
            {uniqueUsersCount}
          </div>
          <div className="admin-app-downloads-s21" >
            Distinct shortlisted candidates verified
          </div>
        </Card>

        <Card elevated className="admin-app-downloads-s22" >
          <div className="admin-app-downloads-s13" >
            <span className="admin-app-downloads-s14" >Client Target</span>
            <div className="admin-app-downloads-s23" >
              <Laptop size={18} />
            </div>
          </div>
          <div className="admin-app-downloads-s24" >
            Windows 10 / 11
          </div>
          <div className="admin-app-downloads-s25" >
            AIAssignmentSetup.exe (x64)
          </div>
        </Card>
      </div>

      {/* Candidates List Table Card */}
      <Card elevated>
        <div
          className="admin-app-downloads-s26" 
        >
          <div className="admin-app-downloads-s27" >
            <Search
              size={16}
              className="admin-app-downloads-s28" 
            />
            <input
              type="text"
              placeholder="Search by candidate name, email, course, or IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="admin-app-downloads-s29" 
            />
          </div>

          <div className="admin-app-downloads-s30" >
            <span className="admin-app-downloads-s31" >
              Showing <strong className="admin-app-downloads-s32" >{filteredDownloads.length}</strong> of{' '}
              <strong className="admin-app-downloads-s33" >{totalDownloads}</strong> downloads
            </span>
          </div>
        </div>

        {filteredDownloads.length === 0 ? (
          <div className="admin-app-downloads-s34" >
            <Download size={48} className="admin-app-downloads-s35"  />
            <h3 className="admin-app-downloads-s36" >
              No Application Downloads Found
            </h3>
            <p className="admin-app-downloads-s37" >
              When shortlisted candidates click the download link in their assessment invitation email or candidate dashboard, their identity and installation timestamp will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="admin-app-downloads-s38" >
            <table className="admin-app-downloads-s39" >
              <thead>
                <tr
                  className="admin-app-downloads-s40" 
                >
                  <th className="admin-app-downloads-s41" >Candidate</th>
                  <th className="admin-app-downloads-s41" >Target Course Track</th>
                  <th className="admin-app-downloads-s41" >Download Date & Time</th>
                  <th className="admin-app-downloads-s41" >IP Address</th>
                  <th className="admin-app-downloads-s41" >Operating Platform</th>
                  <th className="admin-app-downloads-s42" >Application Installer</th>
                </tr>
              </thead>
              <tbody>
                {filteredDownloads.map((dl) => (
                  <tr key={dl.id} className="admin-app-downloads-s43" >
                    {/* Candidate */}
                    <td className="admin-app-downloads-s44" >
                      <div className="admin-app-downloads-s5" >
                        <div
                          className="admin-app-downloads-s45" 
                        >
                          {(dl.name || dl.email || 'U')[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="admin-app-downloads-s46" >
                            {dl.name || 'Anonymous User'}
                          </div>
                          <div className="admin-app-downloads-s47" >
                            {dl.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Course */}
                    <td className="admin-app-downloads-s44" >
                      <span className="admin-app-downloads-s48" >
                        {dl.course_title || 'General Assessment'}
                      </span>
                    </td>

                    {/* Downloaded At */}
                    <td className="admin-app-downloads-s49" >
                      <div className="admin-app-downloads-s50" >
                        <Clock size={13} color="#94a3b8" />
                        <span>
                          {new Date(dl.downloaded_at).toLocaleString([], {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                    </td>

                    {/* IP */}
                    <td className="admin-app-downloads-s44" >
                      <span
                        className="admin-app-downloads-s51" 
                      >
                        {dl.ip_address || 'unknown'}
                      </span>
                    </td>

                    {/* Platform / User Agent */}
                    <td
                      className="admin-app-downloads-s52" 
                      title={dl.user_agent}
                    >
                      <div className="admin-app-downloads-s50" >
                        <Laptop size={14} color="#38bdf8" />
                        <span>
                          {dl.user_agent?.includes('Windows')
                            ? 'Windows Desktop Client'
                            : dl.user_agent
                            ? dl.user_agent.slice(0, 30) + '...'
                            : 'Windows Application'}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="admin-app-downloads-s53" >
                      <Badge variant="success">
                        <CheckCircle size={12} className="admin-app-downloads-s54"  />
                        AIAssignmentSetup.exe
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AdminAppDownloads;

