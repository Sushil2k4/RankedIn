// Reviewed demo copy, selected by the synthetic role only. No private data or model calls.
export const examples: Record<string, [string, string, string, string]> = {
  WEB: [
    "Build an accessible candidate directory with a filter and an empty state.",
    "Render three fictional profiles.",
    "Filter by one skill and handle no matches.",
    "Navigate every control with the keyboard and check a narrow screen.",
  ],
  API: [
    "Build a small inventory service with validated stock changes.",
    "Read and write one item locally.",
    "Reject a negative quantity and report an error.",
    "Replay a request and verify stock only changes once.",
  ],
  DEV: [
    "Create an issue board that keeps tickets between browser visits.",
    "Sketch a ticket and its storage schema.",
    "Send one ticket from the UI to a local service.",
    "Reload the board and handle a simulated service failure.",
  ],
  ML: [
    "Compare a baseline and a small classifier on a public toy dataset.",
    "Fix a train and test split and record the seed.",
    "Compare a simple baseline with a fitted classifier.",
    "Inspect two incorrect predictions and explain the failure mode.",
  ],
  GEN: [
    "Build a citation-based FAQ assistant from five fictional policies.",
    "Split the policies into labeled passages.",
    "Retrieve a passage and display its source next to the answer.",
    "Test a missing answer and reject an unsupported claim.",
  ],
  SRE: [
    "Create a local service health dashboard with a recovery runbook.",
    "Collect latency from a toy endpoint.",
    "Plot a threshold and simulate a slow response.",
    "Verify the alert clears after recovery and record elapsed time.",
  ],
  OPS: [
    "Build a repeatable delivery pipeline for a local container.",
    "Package a small web service.",
    "Automate a test and image build.",
    "Break a test deliberately and check that publication stops.",
  ],
  BI: [
    "Publish a weekly trend report from synthetic shop orders.",
    "Check missing totals and duplicate orders.",
    "Aggregate revenue by week and region.",
    "Reconcile the chart with raw totals and explain an outlier.",
  ],
  DATA: [
    "Create a repeatable daily pipeline from local transit CSV files.",
    "Define an input schema and quarantine one invalid row.",
    "Transform a batch into a daily summary.",
    "Rerun the batch and verify identical counts.",
  ],
  SEC: [
    "Write an incident summary for a synthetic network activity log.",
    "Establish normal traffic levels from sample data.",
    "Group unusual events by time and protocol.",
    "Check a benign explanation before recommending escalation.",
  ],
};
