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
export interface AdminSettings {
    referralRewardAmount: bigint;
    minPurchaseAmount: bigint;
    maxReferralLimit: bigint;
    minWithdrawalAmount: bigint;
    referralEnabled: boolean;
}
export type ReferralStatus = { pending: null } | { rewarded: null };
export interface ReferralStats {
    referralCode: string;
    completedReferrals: bigint;
    pendingReferrals: bigint;
    maxLimit: bigint;
    isAdmin: boolean;
}
export interface WalletBalance {
    availableBalance: bigint;
    pendingBalance: bigint;
    totalBalance: bigint;
}
export type WithdrawalStatus = { pending: null } | { approved: null } | { rejected: null };
export interface WithdrawalRequest {
    id: bigint;
    userId: Principal;
    amount: bigint;
    upiId: string;
    status: WithdrawalStatus;
    createdAt: bigint;
}
export interface ChatMessage {
    id: bigint;
    senderId: Principal;
    recipientId: Principal;
    text: string;
    imageUrl: string;
    voiceUrl: string;
    timestamp: bigint;
    isRead: boolean;
    isDeleted: boolean;
}
export interface ConversationSummary {
    otherUserId: Principal;
    otherUserName: string;
    lastMessage: string;
    lastMessageTime: bigint;
    unreadCount: bigint;
}
// Delivery Settings
export interface DeliverySettings {
    localPincodes: Array<string>;
    localDeliveryCharge: bigint;
    standardDeliveryCharge: bigint;
    longDistanceCharge: bigint;
    longDistanceMinKm: bigint;
    longDistanceMaxKm: bigint;
    deliveryRadius: bigint;
    orderTimeoutMinutes: bigint;
    defaultCommission: bigint;
    commissionIsPercentage: boolean;
    phoneVisibilityHideAfterDelivery: boolean;
    notificationsEnabled: boolean;
}
// Delivery Partner
export type DeliveryPartnerStatus = { pending: null } | { approved: null } | { rejected: null } | { suspended: null };
export interface DeliveryPartner {
    id: bigint;
    principal: Principal;
    fullName: string;
    phone: string;
    email: string;
    address: string;
    aadhaarUrl: string;
    licenseUrl: string;
    panUrl: string;
    vehicleType: string;
    vehicleNumber: string;
    bankOrUpiId: string;
    status: DeliveryPartnerStatus;
    isOnline: boolean;
    createdAt: bigint;
}
// Delivery Orders
export type DeliveryOrderStatus = 
    { waitingAssignment: null } | 
    { assigned: null } | 
    { pickedUp: null } | 
    { outForDelivery: null } | 
    { delivered: null } | 
    { rejected: null };
export interface DeliveryOrder {
    id: bigint;
    orderId: string;
    deliveryPartnerId: Principal | null;
    pickupAddress: string;
    deliveryAddress: string;
    pickupLat: number;
    pickupLng: number;
    deliveryLat: number;
    deliveryLng: number;
    orderAmount: bigint;
    deliveryCharge: bigint;
    partnerEarnings: bigint;
    status: DeliveryOrderStatus;
    customerId: Principal;
    sellerId: Principal;
    assignedAt: bigint | null;
    deliveredAt: bigint | null;
    createdAt: bigint;
}
// Delivery Withdrawal
export type DeliveryWithdrawalStatus = { pending: null } | { approved: null } | { rejected: null };
export interface DeliveryWithdrawal {
    id: bigint;
    partnerId: Principal;
    amount: bigint;
    upiId: string;
    status: DeliveryWithdrawalStatus;
    createdAt: bigint;
}
// Reels
export type ReelApprovalStatus = { pending: null } | { approved: null } | { rejected: null };
export interface ProductTag {
    productId: string;
    productName: string;
    productPrice: bigint;
    productImageUrl: string;
}
export interface Reel {
    id: bigint;
    creatorId: Principal;
    videoUrl: string;
    thumbnailUrl: string;
    title: string;
    description: string;
    productTag: ProductTag | null;
    approvalStatus: ReelApprovalStatus;
    likesCount: bigint;
    commentsCount: bigint;
    createdAt: bigint;
}
export interface ReelComment {
    id: bigint;
    reelId: bigint;
    authorId: Principal;
    authorName: string;
    text: string;
    createdAt: bigint;
}
export interface backendInterface {
    // User profiles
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
    // Admin settings
    getAdminSettings(): Promise<AdminSettings>;
    updateAdminSettings(settings: AdminSettings): Promise<void>;
    // Referral system
    getOrCreateReferralCode(): Promise<string>;
    applyReferralCode(code: string): Promise<string>;
    getReferralStats(): Promise<ReferralStats>;
    triggerReferralReward(referredUser: Principal): Promise<void>;
    // Wallet system
    getWalletBalance(): Promise<WalletBalance>;
    adminCreditPendingWallet(user: Principal, amount: bigint): Promise<void>;
    adminReleasePendingToAvailable(user: Principal, amount: bigint): Promise<void>;
    // Withdrawal system
    requestWithdrawal(amount: bigint, upiId: string): Promise<bigint>;
    getWithdrawalHistory(): Promise<Array<WithdrawalRequest>>;
    getPendingWithdrawals(): Promise<Array<WithdrawalRequest>>;
    adminApproveWithdrawal(requestId: bigint): Promise<void>;
    adminRejectWithdrawal(requestId: bigint): Promise<void>;
    // Chat system
    sendChatMessage(recipientId: Principal, text: string, imageUrl: string, voiceUrl: string): Promise<bigint>;
    getConversation(otherUserId: Principal): Promise<Array<ChatMessage>>;
    getConversationList(): Promise<Array<ConversationSummary>>;
    markConversationRead(otherUserId: Principal): Promise<void>;
    deleteChatMessage(messageId: bigint): Promise<void>;
    adminGetSupportChatUsers(): Promise<Array<Principal>>;
    adminGetSupportChat(userId: Principal): Promise<Array<ChatMessage>>;
    // Delivery settings
    getDeliverySettings(): Promise<DeliverySettings>;
    adminUpdateDeliverySettings(settings: DeliverySettings): Promise<void>;
    calculateDeliveryCharge(lat1: number, lng1: number, lat2: number, lng2: number, pincode: string, locationName: string): Promise<bigint>;
    // Delivery partner
    registerDeliveryPartner(fullName: string, phone: string, email: string, address: string, aadhaarUrl: string, licenseUrl: string, panUrl: string, vehicleType: string, vehicleNumber: string, bankOrUpiId: string): Promise<bigint>;
    getMyDeliveryPartnerProfile(): Promise<DeliveryPartner | null>;
    updateDeliveryOnlineStatus(isOnline: boolean): Promise<void>;
    adminGetDeliveryPartners(): Promise<Array<DeliveryPartner>>;
    adminApproveDeliveryPartner(partnerId: bigint): Promise<void>;
    adminRejectDeliveryPartner(partnerId: bigint): Promise<void>;
    adminSuspendDeliveryPartner(partnerId: bigint): Promise<void>;
    // Delivery orders
    getMyAssignedOrders(): Promise<Array<DeliveryOrder>>;
    getAvailableDeliveryOrders(): Promise<Array<DeliveryOrder>>;
    acceptDeliveryOrder(orderId: bigint): Promise<void>;
    rejectDeliveryOrder(orderId: bigint): Promise<void>;
    updateDeliveryOrderStatus(orderId: bigint, newStatus: DeliveryOrderStatus): Promise<void>;
    adminGetDeliveryOrders(): Promise<Array<DeliveryOrder>>;
    adminAssignDeliveryOrder(orderId: bigint, partnerId: Principal): Promise<void>;
    adminCreateDeliveryOrder(orderId: string, pickupAddress: string, deliveryAddress: string, pickupLat: number, pickupLng: number, deliveryLat: number, deliveryLng: number, orderAmount: bigint, deliveryCharge: bigint, partnerEarnings: bigint, customerId: Principal, sellerId: Principal): Promise<bigint>;
    // Delivery wallet
    getDeliveryWalletBalance(): Promise<WalletBalance>;
    requestDeliveryWithdrawal(amount: bigint, upiId: string): Promise<bigint>;
    getDeliveryWithdrawalHistory(): Promise<Array<DeliveryWithdrawal>>;
    adminGetDeliveryWithdrawals(): Promise<Array<DeliveryWithdrawal>>;
    adminApproveDeliveryWithdrawal(wid: bigint): Promise<void>;
    adminRejectDeliveryWithdrawal(wid: bigint): Promise<void>;
    // Reels
    createReel(videoUrl: string, thumbnailUrl: string, title: string, description: string, productTag: ProductTag | null): Promise<bigint>;
    getApprovedReels(): Promise<Array<Reel>>;
    getMyReels(): Promise<Array<Reel>>;
    likeReel(reelId: bigint): Promise<boolean>;
    addReelComment(reelId: bigint, text: string): Promise<bigint>;
    getReelComments(reelId: bigint): Promise<Array<ReelComment>>;
    adminGetPendingReels(): Promise<Array<Reel>>;
    adminApproveReel(reelId: bigint): Promise<void>;
    adminRejectReel(reelId: bigint): Promise<void>;
    adminDeleteReel(reelId: bigint): Promise<void>;
}
