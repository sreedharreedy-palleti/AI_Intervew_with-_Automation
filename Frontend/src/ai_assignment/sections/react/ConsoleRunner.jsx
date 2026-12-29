import React from 'react';
import { Terminal, CheckCircle, XCircle, EyeOff } from 'lucide-react';
import "../css/ConsoleRunner.css";

const ConsoleRunner = ({
  activeConsoleTab,
  setActiveConsoleTab,
  currentTestResult,
}) => {
  return (
    <div className="console-panel">
      <div className="console-tabs-header">
        <div className="console-tab-buttons">
          <button
            className={`console-tab-btn ${activeConsoleTab === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveConsoleTab('tests')}
          >
            Test Cases Evaluation {currentTestResult && `(${currentTestResult.passed_tests}/${currentTestResult.total_tests})`}
          </button>
          <button
            className={`console-tab-btn ${activeConsoleTab === 'output' ? 'active' : ''}`}
            onClick={() => setActiveConsoleTab('output')}
          >
            <Terminal size={14} className="console-runner-s1"  />
            Console / Stderr
          </button>
        </div>

        {currentTestResult && (
          <span
            className="console-runner-s2" style={{ color: currentTestResult.all_passed ? '#34d399' : '#f87171' }}
          >
            {currentTestResult.all_passed ? 'All Tests Passed' : 'Tests Incomplete'}
          </span>
        )}
      </div>

      <div className="console-content">
        {activeConsoleTab === 'tests' ? (
          !currentTestResult ? (
            <div className="console-runner-s3" >
              Click <strong>"Run Code & Tests"</strong> below to test your solution against both public and hidden test cases.
            </div>
          ) : (
            <div className="test-results-grid">
              {/* Public Test Cases */}
              <div className="console-runner-s4" >
                Public Test Cases:
              </div>

              {currentTestResult.public_results?.map((pub) => (
                <div
                  key={pub.test_index}
                  className={`test-result-card ${pub.passed ? 'passed' : 'failed'}`}
                >
                  <div className="test-result-top">
                    <span className="console-runner-s5" >
                      Case {pub.test_index}
                    </span>
                    <div className="console-runner-s6" >
                      <span className="console-runner-s7" >
                        {pub.execution_time_ms} ms
                      </span>
                      {pub.passed ? (
                        <span className="badge-passed">
                          <CheckCircle size={14} /> Passed
                        </span>
                      ) : (
                        <span className="badge-failed">
                          <XCircle size={14} /> Failed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="console-runner-s8" >
                    <div>
                      <span className="console-runner-s9" >Input: </span>
                      <code className="console-runner-s10" >{JSON.stringify(pub.input)}</code>
                    </div>
                    <div>
                      <span className="console-runner-s9" >Expected: </span>
                      <code className="console-runner-s11" >{JSON.stringify(pub.expected_output)}</code>
                    </div>
                    <div>
                      <span className="console-runner-s9" >Output: </span>
                      <code style={{ color: pub.passed ? '#86efac' : '#fca5a5' }}>
                        {JSON.stringify(pub.actual_output)}
                      </code>
                    </div>
                    {pub.error && (
                      <div className="console-runner-s12" >
                        Error: {pub.error}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Hidden Test Cases */}
              <div
                className="console-runner-s13" 
              >
                Hidden Test Cases (Confidential States):
              </div>

              {currentTestResult.hidden_results?.map((hid) => (
                <div
                  key={hid.test_index}
                  className={`hidden-result-pill ${hid.passed ? 'passed' : 'failed'}`}
                >
                  <div className="console-runner-s14" >
                    <EyeOff size={15} color="var(--text-muted)" />
                    <span className="console-runner-s15" >
                      Hidden Test Case {hid.test_index}
                    </span>
                  </div>

                  <div className="console-runner-s6" >
                    <span className="console-runner-s7" >
                      {hid.execution_time_ms} ms
                    </span>
                    {hid.passed ? (
                      <span className="badge-passed">
                        <CheckCircle size={14} /> Passed
                      </span>
                    ) : (
                      <span className="badge-failed">
                        <XCircle size={14} /> Hidden State Not Satisfied
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div>
            {currentTestResult?.stdout && (
              <div className="console-runner-s16" >
                <div className="console-runner-s17" >Stdout:</div>
                <pre
                  className="console-runner-s18" 
                >
                  {currentTestResult.stdout}
                </pre>
              </div>
            )}

            {currentTestResult?.compile_error ? (
              <div>
                <div className="console-runner-s19" >Execution Error:</div>
                <pre
                  className="console-runner-s20" 
                >
                  {currentTestResult.compile_error}
                </pre>
              </div>
            ) : (
              !currentTestResult?.stdout && (
                <div className="console-runner-s21" >
                  No output generated. Print statements will appear here.
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsoleRunner;
