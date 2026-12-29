export type NavSection = 
| "dashboard"
| "lecture-history"
| "live-lecture"
| "mind-maps"
| "settings";

export interface NavItem{
    id: NavSection;
    label: string;
}