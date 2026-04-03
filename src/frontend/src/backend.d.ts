import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Notification {
    id: bigint;
    recipient: Principal;
    message: string;
}
export interface UserProfile {
    name: string;
}
export interface Post {
    id: bigint;
    content: string;
    author: Principal;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminDeletePost(id: bigint): Promise<void>;
    adminDeleteUserProfile(user: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(content: string): Promise<bigint>;
    deleteCallerUserProfile(): Promise<void>;
    deletePost(id: bigint): Promise<void>;
    followUser(target: Principal): Promise<void>;
    getAllPosts(): Promise<Array<Post>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFollowers(user: Principal): Promise<Array<Principal>>;
    getFollowing(user: Principal): Promise<Array<Principal>>;
    getNotifications(): Promise<Array<Notification>>;
    getPost(id: bigint): Promise<Post | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listUserProfiles(): Promise<Array<[Principal, UserProfile]>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendNotification(recipient: Principal, message: string): Promise<bigint>;
    unfollowUser(target: Principal): Promise<void>;
}
