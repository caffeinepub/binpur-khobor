import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Array "mo:core/Array";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Access control system for authentication and authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ============================================================
  // USER PROFILES
  // ============================================================
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  func isNameValid(name : Text) : Bool {
    name.size() > 0;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    checkUserPermissions(caller);
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    checkUserPermissions(caller);
    if (not isNameValid(profile.name)) {
      Runtime.trap("error: Name cannot be empty");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    checkUserPermissions(caller);
    userProfiles.get(user);
  };

  public query ({ caller }) func listUserProfiles() : async [(Principal, UserProfile)] {
    checkAdminPermissions(caller);
    userProfiles.toArray();
  };

  public shared ({ caller }) func deleteCallerUserProfile() : async () {
    checkUserPermissions(caller);
    userProfiles.remove(caller);
  };

  public shared ({ caller }) func adminDeleteUserProfile(user : Principal) : async () {
    checkAdminPermissions(caller);
    userProfiles.remove(user);
  };

  // ============================================================
  // FOLLOWER SYSTEM
  // ============================================================
  let followers = Map.empty<Principal, List.List<Principal>>();
  let following = Map.empty<Principal, List.List<Principal>>();

  public shared ({ caller }) func followUser(target : Principal) : async () {
    checkUserPermissions(caller);
    if (caller == target) {
      Runtime.trap("error: Cannot follow yourself");
    };
    addFollower(target, caller);
    addFollowing(caller, target);
  };

  public shared ({ caller }) func unfollowUser(target : Principal) : async () {
    checkUserPermissions(caller);
    if (AccessControl.isAdmin(accessControlState, target)) {
      Runtime.trap("error: Cannot unfollow admin");
    };
    removeFollower(target, caller);
    removeFollowing(caller, target);
  };

  public query ({ caller }) func getFollowers(user : Principal) : async [Principal] {
    checkUserPermissions(caller);
    switch (followers.get(user)) {
      case (null) { [] };
      case (?fList) { fList.toArray() };
    };
  };

  public query ({ caller }) func getFollowing(user : Principal) : async [Principal] {
    checkUserPermissions(caller);
    switch (following.get(user)) {
      case (null) { [] };
      case (?fList) { fList.toArray() };
    };
  };

  func addFollower(user : Principal, target : Principal) {
    let curr = switch (followers.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?l) { l };
    };
    curr.add(target);
    followers.add(user, curr);
  };

  func removeFollower(user : Principal, target : Principal) {
    let curr = switch (followers.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?l) { l };
    };
    let updated = curr.filter(func(f) { f != target });
    followers.add(user, updated);
  };

  func addFollowing(user : Principal, target : Principal) {
    let curr = switch (following.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?l) { l };
    };
    curr.add(target);
    following.add(user, curr);
  };

  func removeFollowing(user : Principal, target : Principal) {
    let curr = switch (following.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?l) { l };
    };
    let updated = curr.filter(func(f) { f != target });
    following.add(user, updated);
  };

  // ============================================================
  // POST SYSTEM
  // ============================================================
  public type Post = {
    id : Nat;
    author : Principal;
    content : Text;
  };

  let posts = Map.empty<Nat, Post>();
  var nextPostId = 0;

  public shared ({ caller }) func createPost(content : Text) : async Nat {
    checkUserPermissions(caller);
    let postId = nextPostId + 1;
    posts.add(postId, { id = postId; author = caller; content });
    nextPostId += 1;
    postId;
  };

  public query ({ caller }) func getPost(id : Nat) : async ?Post {
    checkUserPermissions(caller);
    posts.get(id);
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    checkUserPermissions(caller);
    posts.values().toArray();
  };

  public shared ({ caller }) func deletePost(id : Nat) : async () {
    checkUserPermissions(caller);
    switch (posts.get(id)) {
      case (null) { Runtime.trap("error: Post not found") };
      case (?post) {
        if (post.author != caller) {
          Runtime.trap("Unauthorized: Can only delete your own posts");
        };
        posts.remove(id);
      };
    };
  };

  public shared ({ caller }) func adminDeletePost(id : Nat) : async () {
    checkAdminPermissions(caller);
    posts.remove(id);
  };

  // ============================================================
  // NOTIFICATIONS
  // ============================================================
  public type Notification = {
    id : Nat;
    recipient : Principal;
    message : Text;
  };

  let notifications = Map.empty<Nat, Notification>();
  var nextNotificationId = 0;

  public query ({ caller }) func getNotifications() : async [Notification] {
    checkUserPermissions(caller);
    notifications.values().toArray().filter(
      func(n) { n.recipient == caller },
    );
  };

  public shared ({ caller }) func sendNotification(recipient : Principal, message : Text) : async Nat {
    checkUserPermissions(caller);
    let notifId = nextNotificationId + 1;
    notifications.add(notifId, { id = notifId; recipient; message });
    nextNotificationId += 1;
    notifId;
  };

  // ============================================================
  // ADMIN SETTINGS
  // ============================================================
  public type AdminSettings = {
    referralRewardAmount : Nat;
    minPurchaseAmount : Nat;
    maxReferralLimit : Nat;
    minWithdrawalAmount : Nat;
    referralEnabled : Bool;
  };

  var adminSettings : AdminSettings = {
    referralRewardAmount = 25;
    minPurchaseAmount = 149;
    maxReferralLimit = 5;
    minWithdrawalAmount = 100;
    referralEnabled = true;
  };

  public query func getAdminSettings() : async AdminSettings {
    adminSettings;
  };

  public shared ({ caller }) func updateAdminSettings(settings : AdminSettings) : async () {
    checkAdminPermissions(caller);
    adminSettings := settings;
  };

  // ============================================================
  // REFERRAL SYSTEM
  // ============================================================
  public type ReferralStatus = { #pending; #rewarded };

  public type ReferralRecord = {
    id : Nat;
    referrerId : Principal;
    referredUser : Principal;
    status : ReferralStatus;
  };

  public type ReferralStats = {
    referralCode : Text;
    completedReferrals : Nat;
    pendingReferrals : Nat;
    maxLimit : Nat;
    isAdmin : Bool;
  };

  let referralCodes = Map.empty<Principal, Text>();
  let codeToUser = Map.empty<Text, Principal>();
  let referralsByReferrer = Map.empty<Principal, List.List<ReferralRecord>>();
  let referredBy = Map.empty<Principal, Principal>();

  var nextReferralId = 0;

  func generateCode(p : Principal) : Text {
    let pText = p.toText();
    var code = "BK";
    var count = 0;
    for (c in pText.chars()) {
      if (count < 6 and c != '-') {
        code := code # Text.fromChar(c);
        count += 1;
      };
    };
    code;
  };

  func makeUniqueCode(base : Text, attempt : Nat) : Text {
    if (attempt == 0) { base }
    else { base # attempt.toText() };
  };

  public shared ({ caller }) func getOrCreateReferralCode() : async Text {
    checkUserPermissions(caller);
    switch (referralCodes.get(caller)) {
      case (?code) { code };
      case (null) {
        let base = generateCode(caller);
        var attempt = 0;
        var candidate = makeUniqueCode(base, attempt);
        label search loop {
          switch (codeToUser.get(candidate)) {
            case (null) { break search };
            case (?_) {
              attempt += 1;
              candidate := makeUniqueCode(base, attempt);
            };
          };
        };
        referralCodes.add(caller, candidate);
        codeToUser.add(candidate, caller);
        candidate;
      };
    };
  };

  public shared ({ caller }) func applyReferralCode(code : Text) : async Text {
    checkUserPermissions(caller);
    if (not adminSettings.referralEnabled) {
      Runtime.trap("error: Referral system is currently disabled");
    };
    switch (referredBy.get(caller)) {
      case (?_) { Runtime.trap("error: You have already used a referral code") };
      case (null) {};
    };
    switch (codeToUser.get(code)) {
      case (null) { Runtime.trap("error: Invalid referral code") };
      case (?referrer) {
        if (referrer == caller) {
          Runtime.trap("error: Cannot use your own referral code");
        };
        if (not AccessControl.isAdmin(accessControlState, referrer)) {
          let existing = switch (referralsByReferrer.get(referrer)) {
            case (null) { List.empty<ReferralRecord>() };
            case (?l) { l };
          };
          if (existing.size() >= adminSettings.maxReferralLimit) {
            Runtime.trap("error: This user has reached their referral limit");
          };
        };
        let recId = nextReferralId + 1;
        let record : ReferralRecord = {
          id = recId;
          referrerId = referrer;
          referredUser = caller;
          status = #pending;
        };
        nextReferralId += 1;
        referredBy.add(caller, referrer);
        let existing = switch (referralsByReferrer.get(referrer)) {
          case (null) { List.empty<ReferralRecord>() };
          case (?l) { l };
        };
        existing.add(record);
        referralsByReferrer.add(referrer, existing);
        "ok";
      };
    };
  };

  public query ({ caller }) func getReferralStats() : async ReferralStats {
    checkUserPermissions(caller);
    let code = switch (referralCodes.get(caller)) {
      case (?c) { c };
      case (null) { "" };
    };
    let recs = switch (referralsByReferrer.get(caller)) {
      case (null) { List.empty<ReferralRecord>() };
      case (?l) { l };
    };
    var completed = 0;
    var pending = 0;
    for (r in recs.values()) {
      switch (r.status) {
        case (#rewarded) { completed += 1 };
        case (#pending) { pending += 1 };
      };
    };
    let isAdminUser = AccessControl.isAdmin(accessControlState, caller);
    {
      referralCode = code;
      completedReferrals = completed;
      pendingReferrals = pending;
      maxLimit = if (isAdminUser) { 999999 } else { adminSettings.maxReferralLimit };
      isAdmin = isAdminUser;
    };
  };

  public shared ({ caller }) func triggerReferralReward(referredUser : Principal) : async () {
    checkAdminPermissions(caller);
    switch (referredBy.get(referredUser)) {
      case (null) { Runtime.trap("error: This user was not referred") };
      case (?referrer) {
        let recs = switch (referralsByReferrer.get(referrer)) {
          case (null) { Runtime.trap("error: No referral records found") };
          case (?l) { l };
        };
        var found = false;
        let updated = recs.map<ReferralRecord, ReferralRecord>(func(r : ReferralRecord) : ReferralRecord {
          if (r.referredUser == referredUser and r.status == #pending) {
            found := true;
            { id = r.id; referrerId = r.referrerId; referredUser = r.referredUser; status = #rewarded };
          } else { r };
        });
        if (not found) {
          Runtime.trap("error: No pending referral found for this user");
        };
        referralsByReferrer.add(referrer, updated);
        creditPendingInternal(referrer, adminSettings.referralRewardAmount);
      };
    };
  };

  // ============================================================
  // WALLET SYSTEM
  // ============================================================
  public type WalletBalance = {
    availableBalance : Nat;
    pendingBalance : Nat;
    totalBalance : Nat;
  };

  let walletAvailable = Map.empty<Principal, Nat>();
  let walletPending = Map.empty<Principal, Nat>();

  func creditPendingInternal(user : Principal, amount : Nat) {
    let curr = switch (walletPending.get(user)) {
      case (null) { 0 };
      case (?v) { v };
    };
    walletPending.add(user, curr + amount);
  };

  func releasePendingInternal(user : Principal, amount : Nat) {
    let currPending = switch (walletPending.get(user)) {
      case (null) { 0 };
      case (?v) { v };
    };
    let toRelease = if (amount > currPending) { currPending } else { amount };
    let newPending : Nat = if (toRelease >= currPending) { 0 } else { currPending - toRelease };
    walletPending.add(user, newPending);
    let currAvailable = switch (walletAvailable.get(user)) {
      case (null) { 0 };
      case (?v) { v };
    };
    walletAvailable.add(user, currAvailable + toRelease);
  };

  public query ({ caller }) func getWalletBalance() : async WalletBalance {
    checkUserPermissions(caller);
    let avail = switch (walletAvailable.get(caller)) {
      case (null) { 0 };
      case (?v) { v };
    };
    let pend = switch (walletPending.get(caller)) {
      case (null) { 0 };
      case (?v) { v };
    };
    { availableBalance = avail; pendingBalance = pend; totalBalance = avail + pend };
  };

  public shared ({ caller }) func adminCreditPendingWallet(user : Principal, amount : Nat) : async () {
    checkAdminPermissions(caller);
    creditPendingInternal(user, amount);
  };

  public shared ({ caller }) func adminReleasePendingToAvailable(user : Principal, amount : Nat) : async () {
    checkAdminPermissions(caller);
    releasePendingInternal(user, amount);
  };

  // ============================================================
  // WITHDRAWAL SYSTEM
  // ============================================================
  public type WithdrawalStatus = { #pending; #approved; #rejected };

  public type WithdrawalRequest = {
    id : Nat;
    userId : Principal;
    amount : Nat;
    upiId : Text;
    status : WithdrawalStatus;
    createdAt : Int;
  };

  let withdrawalRequests = Map.empty<Nat, WithdrawalRequest>();
  var nextWithdrawalId = 0;

  public shared ({ caller }) func requestWithdrawal(amount : Nat, upiId : Text) : async Nat {
    checkUserPermissions(caller);
    if (amount < adminSettings.minWithdrawalAmount) {
      Runtime.trap("error: Amount is below minimum withdrawal limit");
    };
    if (upiId.size() == 0) {
      Runtime.trap("error: UPI ID cannot be empty");
    };
    let avail = switch (walletAvailable.get(caller)) {
      case (null) { 0 };
      case (?v) { v };
    };
    if (avail < amount) {
      Runtime.trap("error: Insufficient available balance");
    };
    let newAvail : Nat = if (amount >= avail) { 0 } else { avail - amount };
    walletAvailable.add(caller, newAvail);
    let reqId = nextWithdrawalId + 1;
    withdrawalRequests.add(reqId, {
      id = reqId;
      userId = caller;
      amount;
      upiId;
      status = #pending;
      createdAt = Time.now();
    });
    nextWithdrawalId += 1;
    reqId;
  };

  public query ({ caller }) func getWithdrawalHistory() : async [WithdrawalRequest] {
    checkUserPermissions(caller);
    withdrawalRequests.values().toArray().filter(
      func(r) { r.userId == caller },
    );
  };

  public query ({ caller }) func getPendingWithdrawals() : async [WithdrawalRequest] {
    checkAdminPermissions(caller);
    withdrawalRequests.values().toArray().filter(
      func(r) {
        switch (r.status) {
          case (#pending) { true };
          case (_) { false };
        };
      },
    );
  };

  public shared ({ caller }) func adminApproveWithdrawal(requestId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (withdrawalRequests.get(requestId)) {
      case (null) { Runtime.trap("error: Withdrawal request not found") };
      case (?req) {
        switch (req.status) {
          case (#pending) {};
          case (_) { Runtime.trap("error: Request is not in pending state") };
        };
        withdrawalRequests.add(requestId, {
          id = req.id;
          userId = req.userId;
          amount = req.amount;
          upiId = req.upiId;
          status = #approved;
          createdAt = req.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func adminRejectWithdrawal(requestId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (withdrawalRequests.get(requestId)) {
      case (null) { Runtime.trap("error: Withdrawal request not found") };
      case (?req) {
        switch (req.status) {
          case (#pending) {};
          case (_) { Runtime.trap("error: Request is not in pending state") };
        };
        let currAvail = switch (walletAvailable.get(req.userId)) {
          case (null) { 0 };
          case (?v) { v };
        };
        walletAvailable.add(req.userId, currAvail + req.amount);
        withdrawalRequests.add(requestId, {
          id = req.id;
          userId = req.userId;
          amount = req.amount;
          upiId = req.upiId;
          status = #rejected;
          createdAt = req.createdAt;
        });
      };
    };
  };

  // ============================================================
  // CHAT SYSTEM
  // ============================================================
  public type ChatMessage = {
    id : Nat;
    senderId : Principal;
    recipientId : Principal;
    text : Text;
    imageUrl : Text;
    voiceUrl : Text;
    timestamp : Int;
    isRead : Bool;
    isDeleted : Bool;
  };

  public type ConversationSummary = {
    otherUserId : Principal;
    otherUserName : Text;
    lastMessage : Text;
    lastMessageTime : Int;
    unreadCount : Nat;
  };

  let chatMessages = Map.empty<Nat, ChatMessage>();
  var nextChatMessageId = 0;

  func convKey(a : Principal, b : Principal) : Text {
    let aText = a.toText();
    let bText = b.toText();
    if (aText < bText) { aText # "||" # bText }
    else { bText # "||" # aText };
  };

  let conversationIndex = Map.empty<Text, List.List<Nat>>();
  let userConversations = Map.empty<Principal, List.List<Principal>>();

  func addConversationParticipant(user : Principal, other : Principal) {
    let curr = switch (userConversations.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?l) { l };
    };
    var found = false;
    for (p in curr.values()) {
      if (p == other) { found := true };
    };
    if (not found) {
      curr.add(other);
      userConversations.add(user, curr);
    };
  };

  public shared ({ caller }) func sendChatMessage(
    recipientId : Principal,
    text : Text,
    imageUrl : Text,
    voiceUrl : Text,
  ) : async Nat {
    checkUserPermissions(caller);
    if (caller == recipientId) {
      Runtime.trap("error: Cannot message yourself");
    };
    if (text.size() == 0 and imageUrl.size() == 0 and voiceUrl.size() == 0) {
      Runtime.trap("error: Message must have text, image, or voice");
    };
    let msgId = nextChatMessageId + 1;
    nextChatMessageId += 1;
    let msg : ChatMessage = {
      id = msgId;
      senderId = caller;
      recipientId;
      text;
      imageUrl;
      voiceUrl;
      timestamp = Time.now();
      isRead = false;
      isDeleted = false;
    };
    chatMessages.add(msgId, msg);
    let key = convKey(caller, recipientId);
    let existing = switch (conversationIndex.get(key)) {
      case (null) { List.empty<Nat>() };
      case (?l) { l };
    };
    existing.add(msgId);
    conversationIndex.add(key, existing);
    addConversationParticipant(caller, recipientId);
    addConversationParticipant(recipientId, caller);
    msgId;
  };

  public query ({ caller }) func getConversation(otherUserId : Principal) : async [ChatMessage] {
    checkUserPermissions(caller);
    let key = convKey(caller, otherUserId);
    let ids = switch (conversationIndex.get(key)) {
      case (null) { return [] };
      case (?l) { l };
    };
    var result = List.empty<ChatMessage>();
    for (id in ids.values()) {
      switch (chatMessages.get(id)) {
        case (null) {};
        case (?msg) {
          if (not msg.isDeleted) {
            result.add(msg);
          };
        };
      };
    };
    result.toArray();
  };

  public shared ({ caller }) func markConversationRead(otherUserId : Principal) : async () {
    checkUserPermissions(caller);
    let key = convKey(caller, otherUserId);
    let ids = switch (conversationIndex.get(key)) {
      case (null) { return };
      case (?l) { l };
    };
    for (id in ids.values()) {
      switch (chatMessages.get(id)) {
        case (null) {};
        case (?msg) {
          if (msg.recipientId == caller and not msg.isRead) {
            chatMessages.add(id, {
              id = msg.id;
              senderId = msg.senderId;
              recipientId = msg.recipientId;
              text = msg.text;
              imageUrl = msg.imageUrl;
              voiceUrl = msg.voiceUrl;
              timestamp = msg.timestamp;
              isRead = true;
              isDeleted = msg.isDeleted;
            });
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteChatMessage(messageId : Nat) : async () {
    checkUserPermissions(caller);
    switch (chatMessages.get(messageId)) {
      case (null) { Runtime.trap("error: Message not found") };
      case (?msg) {
        if (msg.senderId != caller) {
          Runtime.trap("Unauthorized: Can only delete your own messages");
        };
        chatMessages.add(messageId, {
          id = msg.id;
          senderId = msg.senderId;
          recipientId = msg.recipientId;
          text = msg.text;
          imageUrl = msg.imageUrl;
          voiceUrl = msg.voiceUrl;
          timestamp = msg.timestamp;
          isRead = msg.isRead;
          isDeleted = true;
        });
      };
    };
  };

  public query ({ caller }) func getConversationList() : async [ConversationSummary] {
    checkUserPermissions(caller);
    let others = switch (userConversations.get(caller)) {
      case (null) { return [] };
      case (?l) { l };
    };
    var summaries = List.empty<ConversationSummary>();
    for (other in others.values()) {
      let key = convKey(caller, other);
      let ids = switch (conversationIndex.get(key)) {
        case (null) { List.empty<Nat>() };
        case (?l) { l };
      };
      var lastMsg = "";
      var lastTime : Int = 0;
      var unread = 0;
      for (id in ids.values()) {
        switch (chatMessages.get(id)) {
          case (null) {};
          case (?msg) {
            if (not msg.isDeleted) {
              if (msg.timestamp > lastTime) {
                lastTime := msg.timestamp;
                lastMsg := if (msg.text.size() > 0) { msg.text }
                  else if (msg.imageUrl.size() > 0) { "[Image]" }
                  else { "[Voice]" };
              };
              if (msg.recipientId == caller and not msg.isRead) {
                unread += 1;
              };
            };
          };
        };
      };
      let otherName = switch (userProfiles.get(other)) {
        case (null) { other.toText() };
        case (?p) { p.name };
      };
      summaries.add({
        otherUserId = other;
        otherUserName = otherName;
        lastMessage = lastMsg;
        lastMessageTime = lastTime;
        unreadCount = unread;
      });
    };
    summaries.toArray();
  };

  public query ({ caller }) func adminGetSupportChatUsers() : async [Principal] {
    checkAdminPermissions(caller);
    let adminPrincipal = caller;
    let others = switch (userConversations.get(adminPrincipal)) {
      case (null) { return [] };
      case (?l) { l };
    };
    others.toArray();
  };

  public query ({ caller }) func adminGetSupportChat(userId : Principal) : async [ChatMessage] {
    checkAdminPermissions(caller);
    let key = convKey(caller, userId);
    let ids = switch (conversationIndex.get(key)) {
      case (null) { return [] };
      case (?l) { l };
    };
    var result = List.empty<ChatMessage>();
    for (id in ids.values()) {
      switch (chatMessages.get(id)) {
        case (null) {};
        case (?msg) {
          if (not msg.isDeleted) {
            result.add(msg);
          };
        };
      };
    };
    result.toArray();
  };

  // ============================================================
  // DELIVERY SETTINGS
  // ============================================================
  public type DeliverySettings = {
    localPincodes : [Text];
    localDeliveryCharge : Nat;
    standardDeliveryCharge : Nat;
    longDistanceCharge : Nat;
    longDistanceMinKm : Nat;
    longDistanceMaxKm : Nat;
    deliveryRadius : Nat;
    orderTimeoutMinutes : Nat;
    defaultCommission : Nat;
    commissionIsPercentage : Bool;
    phoneVisibilityHideAfterDelivery : Bool;
    notificationsEnabled : Bool;
  };

  var deliverySettings : DeliverySettings = {
    localPincodes = ["721514", "721504"];
    localDeliveryCharge = 15;
    standardDeliveryCharge = 30;
    longDistanceCharge = 50;
    longDistanceMinKm = 10;
    longDistanceMaxKm = 20;
    deliveryRadius = 5;
    orderTimeoutMinutes = 2;
    defaultCommission = 10;
    commissionIsPercentage = true;
    phoneVisibilityHideAfterDelivery = true;
    notificationsEnabled = true;
  };

  public query func getDeliverySettings() : async DeliverySettings {
    deliverySettings;
  };

  public shared ({ caller }) func adminUpdateDeliverySettings(settings : DeliverySettings) : async () {
    checkAdminPermissions(caller);
    deliverySettings := settings;
  };

  // Haversine distance calculation (returns km as Nat * 10, i.e. 24 = 2.4km)
  func haversineKm(lat1 : Float, lng1 : Float, lat2 : Float, lng2 : Float) : Float {
    let r = 6371.0;
    let dLat = (lat2 - lat1) * Float.pi / 180.0;
    let dLng = (lng2 - lng1) * Float.pi / 180.0;
    let a = Float.sin(dLat / 2.0) * Float.sin(dLat / 2.0) +
      Float.cos(lat1 * Float.pi / 180.0) * Float.cos(lat2 * Float.pi / 180.0) *
      Float.sin(dLng / 2.0) * Float.sin(dLng / 2.0);
    let c = 2.0 * Float.arctan2(Float.sqrt(a), Float.sqrt(1.0 - a));
    r * c;
  };

  public query func calculateDeliveryCharge(
    lat1 : Float,
    lng1 : Float,
    lat2 : Float,
    lng2 : Float,
    pincode : Text,
    _locationName : Text,
  ) : async Nat {
    let distKm = haversineKm(lat1, lng1, lat2, lng2);
    let distKmNat = distKm.toInt();
    // Check if local pincode
    var isLocal = false;
    for (pc in deliverySettings.localPincodes.values()) {
      if (pc == pincode) { isLocal := true };
    };
    if (isLocal) {
      deliverySettings.localDeliveryCharge;
    } else if (distKmNat >= Int.fromNat(deliverySettings.longDistanceMinKm) and distKmNat <= Int.fromNat(deliverySettings.longDistanceMaxKm)) {
      deliverySettings.longDistanceCharge;
    } else {
      deliverySettings.standardDeliveryCharge;
    };
  };

  // ============================================================
  // DELIVERY PARTNER REGISTRATION
  // ============================================================
  public type DeliveryPartnerStatus = { #pending; #approved; #rejected; #suspended };

  public type DeliveryPartner = {
    id : Nat;
    principal : Principal;
    fullName : Text;
    phone : Text;
    email : Text;
    address : Text;
    aadhaarUrl : Text;
    licenseUrl : Text;
    panUrl : Text;
    vehicleType : Text;
    vehicleNumber : Text;
    bankOrUpiId : Text;
    status : DeliveryPartnerStatus;
    isOnline : Bool;
    createdAt : Int;
  };

  let deliveryPartners = Map.empty<Nat, DeliveryPartner>();
  let partnerByPrincipal = Map.empty<Principal, Nat>();
  var nextPartnerId = 0;

  public shared ({ caller }) func registerDeliveryPartner(
    fullName : Text,
    phone : Text,
    email : Text,
    address : Text,
    aadhaarUrl : Text,
    licenseUrl : Text,
    panUrl : Text,
    vehicleType : Text,
    vehicleNumber : Text,
    bankOrUpiId : Text,
  ) : async Nat {
    checkUserPermissions(caller);
    if (fullName.size() == 0) {
      Runtime.trap("error: Full name is required");
    };
    if (phone.size() == 0) {
      Runtime.trap("error: Phone number is required");
    };
    if (aadhaarUrl.size() == 0) {
      Runtime.trap("error: Aadhaar card upload is required");
    };
    // Check if already registered
    switch (partnerByPrincipal.get(caller)) {
      case (?_) { Runtime.trap("error: You are already registered as a delivery partner") };
      case (null) {};
    };
    let partnerId = nextPartnerId + 1;
    nextPartnerId += 1;
    deliveryPartners.add(partnerId, {
      id = partnerId;
      principal = caller;
      fullName;
      phone;
      email;
      address;
      aadhaarUrl;
      licenseUrl;
      panUrl;
      vehicleType;
      vehicleNumber;
      bankOrUpiId;
      status = #pending;
      isOnline = false;
      createdAt = Time.now();
    });
    partnerByPrincipal.add(caller, partnerId);
    partnerId;
  };

  public query ({ caller }) func getMyDeliveryPartnerProfile() : async ?DeliveryPartner {
    checkUserPermissions(caller);
    switch (partnerByPrincipal.get(caller)) {
      case (null) { null };
      case (?id) { deliveryPartners.get(id) };
    };
  };

  public shared ({ caller }) func updateDeliveryOnlineStatus(isOnline : Bool) : async () {
    checkUserPermissions(caller);
    switch (partnerByPrincipal.get(caller)) {
      case (null) { Runtime.trap("error: You are not registered as a delivery partner") };
      case (?id) {
        switch (deliveryPartners.get(id)) {
          case (null) { Runtime.trap("error: Partner record not found") };
          case (?p) {
            switch (p.status) {
              case (#approved) {};
              case (_) { Runtime.trap("error: Only approved partners can change online status") };
            };
            deliveryPartners.add(id, {
              id = p.id;
              principal = p.principal;
              fullName = p.fullName;
              phone = p.phone;
              email = p.email;
              address = p.address;
              aadhaarUrl = p.aadhaarUrl;
              licenseUrl = p.licenseUrl;
              panUrl = p.panUrl;
              vehicleType = p.vehicleType;
              vehicleNumber = p.vehicleNumber;
              bankOrUpiId = p.bankOrUpiId;
              status = p.status;
              isOnline;
              createdAt = p.createdAt;
            });
          };
        };
      };
    };
  };

  public query ({ caller }) func adminGetDeliveryPartners() : async [DeliveryPartner] {
    checkAdminPermissions(caller);
    deliveryPartners.values().toArray();
  };

  public shared ({ caller }) func adminApproveDeliveryPartner(partnerId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (deliveryPartners.get(partnerId)) {
      case (null) { Runtime.trap("error: Partner not found") };
      case (?p) {
        deliveryPartners.add(partnerId, {
          id = p.id; principal = p.principal; fullName = p.fullName; phone = p.phone;
          email = p.email; address = p.address; aadhaarUrl = p.aadhaarUrl;
          licenseUrl = p.licenseUrl; panUrl = p.panUrl; vehicleType = p.vehicleType;
          vehicleNumber = p.vehicleNumber; bankOrUpiId = p.bankOrUpiId;
          status = #approved; isOnline = p.isOnline; createdAt = p.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func adminRejectDeliveryPartner(partnerId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (deliveryPartners.get(partnerId)) {
      case (null) { Runtime.trap("error: Partner not found") };
      case (?p) {
        deliveryPartners.add(partnerId, {
          id = p.id; principal = p.principal; fullName = p.fullName; phone = p.phone;
          email = p.email; address = p.address; aadhaarUrl = p.aadhaarUrl;
          licenseUrl = p.licenseUrl; panUrl = p.panUrl; vehicleType = p.vehicleType;
          vehicleNumber = p.vehicleNumber; bankOrUpiId = p.bankOrUpiId;
          status = #rejected; isOnline = false; createdAt = p.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func adminSuspendDeliveryPartner(partnerId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (deliveryPartners.get(partnerId)) {
      case (null) { Runtime.trap("error: Partner not found") };
      case (?p) {
        deliveryPartners.add(partnerId, {
          id = p.id; principal = p.principal; fullName = p.fullName; phone = p.phone;
          email = p.email; address = p.address; aadhaarUrl = p.aadhaarUrl;
          licenseUrl = p.licenseUrl; panUrl = p.panUrl; vehicleType = p.vehicleType;
          vehicleNumber = p.vehicleNumber; bankOrUpiId = p.bankOrUpiId;
          status = #suspended; isOnline = false; createdAt = p.createdAt;
        });
      };
    };
  };

  // ============================================================
  // DELIVERY ORDERS
  // ============================================================
  public type DeliveryOrderStatus = {
    #waitingAssignment;
    #assigned;
    #pickedUp;
    #outForDelivery;
    #delivered;
    #rejected;
  };

  public type DeliveryOrder = {
    id : Nat;
    orderId : Text;
    deliveryPartnerId : ?Principal;
    pickupAddress : Text;
    deliveryAddress : Text;
    pickupLat : Float;
    pickupLng : Float;
    deliveryLat : Float;
    deliveryLng : Float;
    orderAmount : Nat;
    deliveryCharge : Nat;
    partnerEarnings : Nat;
    status : DeliveryOrderStatus;
    customerId : Principal;
    sellerId : Principal;
    assignedAt : ?Int;
    deliveredAt : ?Int;
    createdAt : Int;
  };

  let deliveryOrders = Map.empty<Nat, DeliveryOrder>();
  var nextDeliveryOrderId = 0;

  public shared ({ caller }) func adminCreateDeliveryOrder(
    orderId : Text,
    pickupAddress : Text,
    deliveryAddress : Text,
    pickupLat : Float,
    pickupLng : Float,
    deliveryLat : Float,
    deliveryLng : Float,
    orderAmount : Nat,
    deliveryCharge : Nat,
    partnerEarnings : Nat,
    customerId : Principal,
    sellerId : Principal,
  ) : async Nat {
    checkAdminPermissions(caller);
    let oid = nextDeliveryOrderId + 1;
    nextDeliveryOrderId += 1;
    deliveryOrders.add(oid, {
      id = oid;
      orderId;
      deliveryPartnerId = null;
      pickupAddress;
      deliveryAddress;
      pickupLat;
      pickupLng;
      deliveryLat;
      deliveryLng;
      orderAmount;
      deliveryCharge;
      partnerEarnings;
      status = #waitingAssignment;
      customerId;
      sellerId;
      assignedAt = null;
      deliveredAt = null;
      createdAt = Time.now();
    });
    oid;
  };

  public query ({ caller }) func getMyAssignedOrders() : async [DeliveryOrder] {
    checkUserPermissions(caller);
    deliveryOrders.values().toArray().filter(
      func(o) {
        switch (o.deliveryPartnerId) {
          case (null) { false };
          case (?pid) { pid == caller };
        };
      },
    );
  };

  public query ({ caller }) func getAvailableDeliveryOrders() : async [DeliveryOrder] {
    checkUserPermissions(caller);
    deliveryOrders.values().toArray().filter(
      func(o) {
        switch (o.status) {
          case (#waitingAssignment) { true };
          case (_) { false };
        };
      },
    );
  };

  public shared ({ caller }) func acceptDeliveryOrder(orderId : Nat) : async () {
    checkUserPermissions(caller);
    switch (partnerByPrincipal.get(caller)) {
      case (null) { Runtime.trap("error: Not registered as delivery partner") };
      case (?pid) {
        switch (deliveryPartners.get(pid)) {
          case (null) { Runtime.trap("error: Partner record not found") };
          case (?p) {
            switch (p.status) {
              case (#approved) {};
              case (_) { Runtime.trap("error: Only approved partners can accept orders") };
            };
          };
        };
      };
    };
    switch (deliveryOrders.get(orderId)) {
      case (null) { Runtime.trap("error: Order not found") };
      case (?o) {
        switch (o.status) {
          case (#waitingAssignment) {};
          case (_) { Runtime.trap("error: Order is no longer available") };
        };
        deliveryOrders.add(orderId, {
          id = o.id; orderId = o.orderId;
          deliveryPartnerId = ?caller;
          pickupAddress = o.pickupAddress; deliveryAddress = o.deliveryAddress;
          pickupLat = o.pickupLat; pickupLng = o.pickupLng;
          deliveryLat = o.deliveryLat; deliveryLng = o.deliveryLng;
          orderAmount = o.orderAmount; deliveryCharge = o.deliveryCharge;
          partnerEarnings = o.partnerEarnings;
          status = #assigned;
          customerId = o.customerId; sellerId = o.sellerId;
          assignedAt = ?Time.now(); deliveredAt = null;
          createdAt = o.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func rejectDeliveryOrder(orderId : Nat) : async () {
    checkUserPermissions(caller);
    switch (deliveryOrders.get(orderId)) {
      case (null) { Runtime.trap("error: Order not found") };
      case (?o) {
        switch (o.status) {
          case (#waitingAssignment) {};
          case (_) { Runtime.trap("error: Order cannot be rejected in its current state") };
        };
        deliveryOrders.add(orderId, {
          id = o.id; orderId = o.orderId;
          deliveryPartnerId = null;
          pickupAddress = o.pickupAddress; deliveryAddress = o.deliveryAddress;
          pickupLat = o.pickupLat; pickupLng = o.pickupLng;
          deliveryLat = o.deliveryLat; deliveryLng = o.deliveryLng;
          orderAmount = o.orderAmount; deliveryCharge = o.deliveryCharge;
          partnerEarnings = o.partnerEarnings;
          status = #rejected;
          customerId = o.customerId; sellerId = o.sellerId;
          assignedAt = null; deliveredAt = null;
          createdAt = o.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func updateDeliveryOrderStatus(orderId : Nat, newStatus : DeliveryOrderStatus) : async () {
    checkUserPermissions(caller);
    switch (deliveryOrders.get(orderId)) {
      case (null) { Runtime.trap("error: Order not found") };
      case (?o) {
        switch (o.deliveryPartnerId) {
          case (null) { Runtime.trap("error: Order not assigned to you") };
          case (?pid) {
            if (pid != caller) {
              Runtime.trap("error: Order not assigned to you");
            };
          };
        };
        let isDelivered = switch (newStatus) {
          case (#delivered) { true };
          case (_) { false };
        };
        let deliveredAt : ?Int = if (isDelivered) { ?Time.now() } else { o.deliveredAt };
        deliveryOrders.add(orderId, {
          id = o.id; orderId = o.orderId;
          deliveryPartnerId = o.deliveryPartnerId;
          pickupAddress = o.pickupAddress; deliveryAddress = o.deliveryAddress;
          pickupLat = o.pickupLat; pickupLng = o.pickupLng;
          deliveryLat = o.deliveryLat; deliveryLng = o.deliveryLng;
          orderAmount = o.orderAmount; deliveryCharge = o.deliveryCharge;
          partnerEarnings = o.partnerEarnings;
          status = newStatus;
          customerId = o.customerId; sellerId = o.sellerId;
          assignedAt = o.assignedAt; deliveredAt;
          createdAt = o.createdAt;
        });
        // Credit earnings on delivery
        if (isDelivered) {
          let currAvail = switch (deliveryWalletAvailable.get(caller)) {
            case (null) { 0 };
            case (?v) { v };
          };
          deliveryWalletAvailable.add(caller, currAvail + o.partnerEarnings);
        };
      };
    };
  };

  public query ({ caller }) func adminGetDeliveryOrders() : async [DeliveryOrder] {
    checkAdminPermissions(caller);
    deliveryOrders.values().toArray();
  };

  public shared ({ caller }) func adminAssignDeliveryOrder(orderId : Nat, partnerId : Principal) : async () {
    checkAdminPermissions(caller);
    switch (deliveryOrders.get(orderId)) {
      case (null) { Runtime.trap("error: Order not found") };
      case (?o) {
        deliveryOrders.add(orderId, {
          id = o.id; orderId = o.orderId;
          deliveryPartnerId = ?partnerId;
          pickupAddress = o.pickupAddress; deliveryAddress = o.deliveryAddress;
          pickupLat = o.pickupLat; pickupLng = o.pickupLng;
          deliveryLat = o.deliveryLat; deliveryLng = o.deliveryLng;
          orderAmount = o.orderAmount; deliveryCharge = o.deliveryCharge;
          partnerEarnings = o.partnerEarnings;
          status = #assigned;
          customerId = o.customerId; sellerId = o.sellerId;
          assignedAt = ?Time.now(); deliveredAt = null;
          createdAt = o.createdAt;
        });
      };
    };
  };

  // ============================================================
  // DELIVERY WALLET
  // ============================================================
  let deliveryWalletAvailable = Map.empty<Principal, Nat>();

  public type DeliveryWithdrawalStatus = { #pending; #approved; #rejected };

  public type DeliveryWithdrawal = {
    id : Nat;
    partnerId : Principal;
    amount : Nat;
    upiId : Text;
    status : DeliveryWithdrawalStatus;
    createdAt : Int;
  };

  let deliveryWithdrawals = Map.empty<Nat, DeliveryWithdrawal>();
  var nextDeliveryWithdrawalId = 0;

  public query ({ caller }) func getDeliveryWalletBalance() : async WalletBalance {
    checkUserPermissions(caller);
    let avail = switch (deliveryWalletAvailable.get(caller)) {
      case (null) { 0 };
      case (?v) { v };
    };
    // Count pending withdrawals
    var pending = 0;
    for (w in deliveryWithdrawals.values()) {
      if (w.partnerId == caller) {
        switch (w.status) {
          case (#pending) { pending += w.amount };
          case (_) {};
        };
      };
    };
    { availableBalance = avail; pendingBalance = pending; totalBalance = avail + pending };
  };

  public shared ({ caller }) func requestDeliveryWithdrawal(amount : Nat, upiId : Text) : async Nat {
    checkUserPermissions(caller);
    if (amount < 100) {
      Runtime.trap("error: Minimum withdrawal is 100");
    };
    if (upiId.size() == 0) {
      Runtime.trap("error: UPI ID is required");
    };
    let avail = switch (deliveryWalletAvailable.get(caller)) {
      case (null) { 0 };
      case (?v) { v };
    };
    if (avail < amount) {
      Runtime.trap("error: Insufficient available balance");
    };
    let newAvail : Nat = if (amount >= avail) { 0 } else { avail - amount };
    deliveryWalletAvailable.add(caller, newAvail);
    let wid = nextDeliveryWithdrawalId + 1;
    nextDeliveryWithdrawalId += 1;
    deliveryWithdrawals.add(wid, {
      id = wid;
      partnerId = caller;
      amount;
      upiId;
      status = #pending;
      createdAt = Time.now();
    });
    wid;
  };

  public query ({ caller }) func getDeliveryWithdrawalHistory() : async [DeliveryWithdrawal] {
    checkUserPermissions(caller);
    deliveryWithdrawals.values().toArray().filter(
      func(w) { w.partnerId == caller },
    );
  };

  public query ({ caller }) func adminGetDeliveryWithdrawals() : async [DeliveryWithdrawal] {
    checkAdminPermissions(caller);
    deliveryWithdrawals.values().toArray();
  };

  public shared ({ caller }) func adminApproveDeliveryWithdrawal(wid : Nat) : async () {
    checkAdminPermissions(caller);
    switch (deliveryWithdrawals.get(wid)) {
      case (null) { Runtime.trap("error: Withdrawal not found") };
      case (?w) {
        deliveryWithdrawals.add(wid, {
          id = w.id; partnerId = w.partnerId; amount = w.amount;
          upiId = w.upiId; status = #approved; createdAt = w.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func adminRejectDeliveryWithdrawal(wid : Nat) : async () {
    checkAdminPermissions(caller);
    switch (deliveryWithdrawals.get(wid)) {
      case (null) { Runtime.trap("error: Withdrawal not found") };
      case (?w) {
        // Refund on rejection
        let currAvail = switch (deliveryWalletAvailable.get(w.partnerId)) {
          case (null) { 0 };
          case (?v) { v };
        };
        deliveryWalletAvailable.add(w.partnerId, currAvail + w.amount);
        deliveryWithdrawals.add(wid, {
          id = w.id; partnerId = w.partnerId; amount = w.amount;
          upiId = w.upiId; status = #rejected; createdAt = w.createdAt;
        });
      };
    };
  };

  // ============================================================
  // REELS / SHORT VIDEO SYSTEM
  // ============================================================
  public type ReelApprovalStatus = { #pending; #approved; #rejected };

  public type ProductTag = {
    productId : Text;
    productName : Text;
    productPrice : Nat;
    productImageUrl : Text;
  };

  public type Reel = {
    id : Nat;
    creatorId : Principal;
    videoUrl : Text;
    thumbnailUrl : Text;
    title : Text;
    description : Text;
    productTag : ?ProductTag;
    approvalStatus : ReelApprovalStatus;
    likesCount : Nat;
    commentsCount : Nat;
    createdAt : Int;
  };

  public type ReelComment = {
    id : Nat;
    reelId : Nat;
    authorId : Principal;
    authorName : Text;
    text : Text;
    createdAt : Int;
  };

  let reels = Map.empty<Nat, Reel>();
  var nextReelId = 0;
  let reelLikes = Map.empty<Text, Bool>(); // key: reelId#"||"#principal

  let reelComments = Map.empty<Nat, ReelComment>();
  var nextReelCommentId = 0;

  public shared ({ caller }) func createReel(
    videoUrl : Text,
    thumbnailUrl : Text,
    title : Text,
    description : Text,
    productTag : ?ProductTag,
  ) : async Nat {
    checkUserPermissions(caller);
    if (videoUrl.size() == 0) {
      Runtime.trap("error: Video URL is required");
    };
    if (title.size() == 0) {
      Runtime.trap("error: Title is required");
    };
    let rid = nextReelId + 1;
    nextReelId += 1;
    reels.add(rid, {
      id = rid;
      creatorId = caller;
      videoUrl;
      thumbnailUrl;
      title;
      description;
      productTag;
      approvalStatus = #pending;
      likesCount = 0;
      commentsCount = 0;
      createdAt = Time.now();
    });
    rid;
  };

  public query ({ caller }) func getApprovedReels() : async [Reel] {
    checkUserPermissions(caller);
    reels.values().toArray().filter(
      func(r) {
        switch (r.approvalStatus) {
          case (#approved) { true };
          case (_) { false };
        };
      },
    );
  };

  public query ({ caller }) func getMyReels() : async [Reel] {
    checkUserPermissions(caller);
    reels.values().toArray().filter(
      func(r) { r.creatorId == caller },
    );
  };

  public shared ({ caller }) func likeReel(reelId : Nat) : async Bool {
    checkUserPermissions(caller);
    let key = reelId.toText() # "||" # caller.toText();
    let alreadyLiked = switch (reelLikes.get(key)) {
      case (null) { false };
      case (?v) { v };
    };
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("error: Reel not found") };
      case (?r) {
        if (alreadyLiked) {
          reelLikes.add(key, false);
          let newCount : Nat = if (r.likesCount == 0) { 0 } else { r.likesCount - 1 };
          reels.add(reelId, {
            id = r.id; creatorId = r.creatorId; videoUrl = r.videoUrl;
            thumbnailUrl = r.thumbnailUrl; title = r.title; description = r.description;
            productTag = r.productTag; approvalStatus = r.approvalStatus;
            likesCount = newCount; commentsCount = r.commentsCount; createdAt = r.createdAt;
          });
          false;
        } else {
          reelLikes.add(key, true);
          reels.add(reelId, {
            id = r.id; creatorId = r.creatorId; videoUrl = r.videoUrl;
            thumbnailUrl = r.thumbnailUrl; title = r.title; description = r.description;
            productTag = r.productTag; approvalStatus = r.approvalStatus;
            likesCount = r.likesCount + 1; commentsCount = r.commentsCount; createdAt = r.createdAt;
          });
          true;
        };
      };
    };
  };

  public shared ({ caller }) func addReelComment(reelId : Nat, text : Text) : async Nat {
    checkUserPermissions(caller);
    if (text.size() == 0) {
      Runtime.trap("error: Comment cannot be empty");
    };
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("error: Reel not found") };
      case (?r) {
        let authorName = switch (userProfiles.get(caller)) {
          case (null) { caller.toText() };
          case (?p) { p.name };
        };
        let cid = nextReelCommentId + 1;
        nextReelCommentId += 1;
        reelComments.add(cid, {
          id = cid;
          reelId;
          authorId = caller;
          authorName;
          text;
          createdAt = Time.now();
        });
        reels.add(reelId, {
          id = r.id; creatorId = r.creatorId; videoUrl = r.videoUrl;
          thumbnailUrl = r.thumbnailUrl; title = r.title; description = r.description;
          productTag = r.productTag; approvalStatus = r.approvalStatus;
          likesCount = r.likesCount; commentsCount = r.commentsCount + 1; createdAt = r.createdAt;
        });
        cid;
      };
    };
  };

  public query ({ caller }) func getReelComments(reelId : Nat) : async [ReelComment] {
    checkUserPermissions(caller);
    reelComments.values().toArray().filter(
      func(c) { c.reelId == reelId },
    );
  };

  public query ({ caller }) func adminGetPendingReels() : async [Reel] {
    checkAdminPermissions(caller);
    reels.values().toArray().filter(
      func(r) {
        switch (r.approvalStatus) {
          case (#pending) { true };
          case (_) { false };
        };
      },
    );
  };

  public shared ({ caller }) func adminApproveReel(reelId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("error: Reel not found") };
      case (?r) {
        reels.add(reelId, {
          id = r.id; creatorId = r.creatorId; videoUrl = r.videoUrl;
          thumbnailUrl = r.thumbnailUrl; title = r.title; description = r.description;
          productTag = r.productTag; approvalStatus = #approved;
          likesCount = r.likesCount; commentsCount = r.commentsCount; createdAt = r.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func adminRejectReel(reelId : Nat) : async () {
    checkAdminPermissions(caller);
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("error: Reel not found") };
      case (?r) {
        reels.add(reelId, {
          id = r.id; creatorId = r.creatorId; videoUrl = r.videoUrl;
          thumbnailUrl = r.thumbnailUrl; title = r.title; description = r.description;
          productTag = r.productTag; approvalStatus = #rejected;
          likesCount = r.likesCount; commentsCount = r.commentsCount; createdAt = r.createdAt;
        });
      };
    };
  };

  public shared ({ caller }) func adminDeleteReel(reelId : Nat) : async () {
    checkAdminPermissions(caller);
    reels.remove(reelId);
  };

  // ============================================================
  // ACCESS CONTROL HELPERS
  // ============================================================
  func checkAdminPermissions(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
  };

  func checkUserPermissions(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
  };
};
