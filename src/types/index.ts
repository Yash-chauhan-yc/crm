// src/types/index.ts

export interface LoginResponse {
  data: {
    token: string;
    name: string;
    email: string;
    logo_url: string;
    push_notification_allowed: boolean;
    project_key?: string;
    user_uuid?: string;
    signature?: string;
  };
}

export interface ApiError {
  status: number;
  message: string;
}

export interface User {
  token: string;
  name: string;
  email: string;
  logo_url: string;
}

export type RootStackParamList = {
  Splash:          undefined;
  Login:           undefined;
  Home:            undefined;
  LeadDetail:      {uuid: string};
  SavedSearches:   undefined;
  SearchResults:   {searchParams?: Record<string, any>; ssId?: number; title?: string} | undefined;
  EditLead:        {uuid: string};
  CallLogs:        undefined;
  LeadForm:        undefined;
};