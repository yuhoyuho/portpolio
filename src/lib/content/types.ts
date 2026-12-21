export type FieldState = 'known' | 'missing' | 'notApplicable' | 'withheld' | 'notPerformed';
export type Approval = 'pending' | 'approved' | 'private';
export type EditorialState = 'draft' | 'review' | 'approved' | 'withheld';
export type RoleState = 'direct' | 'shared' | 'none' | 'unknown';
export type VerificationState = 'performed' | 'notPerformed' | 'unknown';
export type PublicRole = {
    status: Exclude<RoleState, 'unknown'>;
    description: string;
};
export type PublicLink = {
    label: string;
    href: string;
};
export type Media = {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption?: string;
};
export type PeriodDate = {
    year: number;
    month?: number;
};
export type Period = {
    start: PeriodDate;
} & ({
    current: true;
    end?: never;
} | {
    current: false;
    end: PeriodDate;
});
export type ProjectCategory = 'work' | 'personal';
export type PublicProject = {
    id: string;
    /** work: company project (실무), personal: personal or team project. */
    category: ProjectCategory;
    slug: string;
    publicTitle: string;
    summary: string;
    roleSummary: string;
    overview: {
        purpose: string;
        audience: string;
        periodLabel: string;
        teamSize?: string;
    };
    roles: Record<'frontend' | 'backend' | 'database' | 'integration', PublicRole>;
    stack: {
        name: string;
        usage: string;
        version?: string;
    }[];
    problem: string[];
    constraintsAndDecisions: {
        constraint: string;
        decision: string;
        owner: string;
        reason: string;
        /** Alternatives the source record actually weighed, each "대안 — 제외 이유". */
        alternatives?: string[];
        /** Cost accepted by this decision. */
        tradeoff?: string;
        /** Condition under which the decision is to be re-evaluated. */
        revisit?: string;
    }[];
    implementationStatus?: 'planned';
    implementation: string[];
    /** Problems hit while building, each traced from symptom to verified result. */
    troubleshooting?: {
        title: string;
        symptom: string;
        cause: string;
        solution: string;
        result: string;
    }[];
    verification: ({
        status: 'performed';
        method: string;
        conditions: string;
        observations: string;
    } | {
        status: 'notPerformed';
        statement: string;
    }) & {
        limitations: string;
    };
    outcome: string;
    outcomeSummary: string;
    retrospective: string[];
    metrics?: {
        value: number;
        unit: string;
        measuredAt: string;
        environment: string;
        method: string;
        baseline: string;
        sourceLabel: string;
    }[];
    links?: PublicLink[];
    media?: Media[];
    tags?: string[];
};
export type PublicProjectCard = Pick<PublicProject, 'id' | 'category' | 'slug' | 'publicTitle' | 'summary' | 'roleSummary' | 'stack' | 'outcomeSummary' | 'tags' | 'links'> & {
    detailRef: string;
    thumbnail?: Media;
    period: string;
    /** Problem → role → decision → evidence rows, all derived from the same approved project record. */
    problems: string[];
    decisions: string[];
    evidence: { observations?: string; conditions?: string; statement?: string };
};
export type PublicProfile = {
    hero: {
        displayName: string;
        role: 'Backend Developer';
        headline: string;
        intro: string;
        primaryCTA: PublicLink;
        secondaryCTA: PublicLink;
        resumeLink?: PublicLink;
    };
    about: {
        intro: string;
        fullstackContext: string;
        backendFocus: string;
        workingPrinciples?: string[];
        /** Projects introduced in About, in display order. Every id must be a published project. */
        featuredProjectIds?: string[];
    };
    contact: {
        intro?: string;
        channels: (PublicLink & {
            type: 'email' | 'github' | 'blog' | 'other';
        })[];
    };
};
export type PublicExperience = {
    id: string;
    organizationLabel: string;
    period: Period;
    position: string;
    responsibilities: string[];
    projectIds?: string[];
    employmentType?: string;
};
export type PublicSkill = {
    id: string;
    name: string;
    usageContext: string;
    evidenceRefs: ({
        type: 'project';
        id: string;
    } | {
        type: 'statement';
        description: string;
    })[];
    category?: string;
    experiencePeriod?: Period;
};
/** guide: technical guide + reproduction SQL; code: runtime code + regression tests. */
export type ContributionKind = 'guide' | 'code';
export type PublicContributionChange = {
    number: number;
    title: string;
    summary: string;
    kind: ContributionKind;
    /** Only merged pull requests are publishable; the validator rejects any other state. */
    status: 'merged';
    href: string;
};
export type PublicContribution = {
    id: string;
    /** Short label for the hero badge, e.g. "ECC". */
    shortName: string;
    repository: PublicLink & { fullName: string };
    role: string;
    summary: string;
    targetBranch: string;
    changes: PublicContributionChange[];
    allChangesLink: PublicLink;
};
// Internal editorial records stay outside src/content and are never UI props.
export type EditorialRecord<T> = {
    id: string;
    values: Partial<T>;
    editorialState: EditorialState;
    fieldStatus: Record<string, FieldState>;
    evidence: Record<string, {
        kind: 'userStatement' | 'publicSource' | 'privateConfirmed' | 'unknown';
        summary: string;
        confirmed: boolean;
    }>;
    disclosure: Record<string, {
        status: Approval;
        approvedBy?: string;
        approvedAt?: string;
        version?: string;
    }>;
};
// Public DTOs contain allowlisted values only. Receipt binds approvals to exact bytes.
export type PublicRecord<T> = {
    value: T;
    receipt: {
        digest: string;
        approvedPaths: string[];
        evidencePaths: string[];
        version: string;
    };
};
export type Content = {
    profile: PublicRecord<PublicProfile> | null;
    experiences: PublicRecord<PublicExperience>[];
    projects: PublicRecord<PublicProject>[];
    skills: PublicRecord<PublicSkill>[];
    contributions: PublicRecord<PublicContribution>[];
};
