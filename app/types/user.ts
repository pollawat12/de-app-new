// app/types/user.ts
export interface DeviceInfo {
    device: string;
    os: string;
    browser: string;
  }
  
  export interface SessionInfo {
    human_readable_date: string;
    device_info: DeviceInfo;
    token: string;
    umeta_id: string;
    user_id: string;
    meta_key: string;
  }
  
  export interface Role {
    value: string;
    label: string;
  }
  
  export interface ProfileImage {
    id: number;
    url: string;
  }
  
  export interface UserData {
    id: number;
    username: string;
    nicename: string;
    email: string;
    url: string;
    date_created: string;
    status: number;
    display_name: string;
    nickname: string;
    first_name: string;
    last_name: string;
    description: string;
    rich_editing: boolean;
    syntax_highlighting: boolean;
    comment_shortcuts: boolean;
    use_ssl: boolean;
    show_admin_bar_front: boolean;
    locale: string;
    roles: string[];
    formatted_roles: Role[];
    profile_image: ProfileImage;
    avatar_url: string;
    user_sessions_info: SessionInfo[];
    user_role?: string[]; // For backward compatibility
    user_email?: string; // For backward compatibility
  }