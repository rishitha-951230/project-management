export const PROJECT_STATUSES = [
    "Working on Scope Understanding",
    "Working on Proposal",
    "Pending for Proposal Sign-Off",
    "WIP by HCL",
    "Closed Complete",
    "Closed Incomplete",
];

export const STATUS_SUBSTATUSES = {
    "Working on Scope Understanding": ["Scope Session", "Site Walk"],
    "Working on Proposal": ["HCL SOW", "ICS SOW"],
    "Pending for Proposal Sign-Off": [],
    "WIP by HCL": [
        "Project Kickoff",
        "Loan AP Installation",
        "Permanent Device Ordered",
        "Permanent Device Delivered",
        "Loan Device Replaced",
        "Dependency from Sasol",
    ],
    "Closed Complete": [],
    "Closed Incomplete": [],
};

export const PENDING_WITH_OPTIONS = ["HCL", "Sasol", "Westcon", "ICS"];
export const ASSIGNEE_OPTIONS = ["Rishitha", "Chandan", "Thabirshan"];
export const ACTIVE_STATUSES = PROJECT_STATUSES.slice(0, 4);

export const LEGACY_SUBSTATUS_NAMES = {
    "Waiting for SOW": "HCL SOW",
    "Waiting for ICS SOW": "ICS SOW",
};

export function normalizeSubstatuses(subStatuses) {
    return subStatuses.map((status) => LEGACY_SUBSTATUS_NAMES[status] || status);
}

export function getEmailList(value = "") {
    return new Set(
        value
            .split(",")
            .map((email) => email.trim().toLowerCase())
            .filter(Boolean)
    );
}
