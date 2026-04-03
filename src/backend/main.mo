import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";

import Migration "migration";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

(with migration = Migration.run)
actor {
  // Access control system for authentication and authorization (no need to guard queries)
  // See with-clause for new permissions.
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Define user profile types
  public type UserProfile = {
    name : Text;
  };

  // Store user profiles using principal as key for efficient access
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper function to validate if a name is non-empty
  func isNameValid(name : Text) : Bool {
    name.size() > 0; // Ensure name is not empty
  };

  // Get current user's profile (can be used to verify login status)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    checkUserPermissions(caller);
    userProfiles.get(caller);
  };

  // Save or update current user's profile with name validation
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    checkUserPermissions(caller);
    if (not isNameValid(profile.name)) {
      Runtime.trap("error: Name cannot be empty");
    };
    userProfiles.add(caller, profile);
  };

  // Get any user's profile by principal (access allowed to all users)
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    checkUserPermissions(caller);
    userProfiles.get(user);
  };

  // Get list of all user profiles (admin only)
  public query ({ caller }) func listUserProfiles() : async [(Principal, UserProfile)] {
    checkAdminPermissions(caller);
    userProfiles.toArray();
  };

  // Delete current user's profile - requires user permissions
  public shared ({ caller }) func deleteCallerUserProfile() : async () {
    checkUserPermissions(caller);
    userProfiles.remove(caller);
  };

  // Delete any user's profile (admin only)
  public shared ({ caller }) func adminDeleteUserProfile(user : Principal) : async () {
    checkAdminPermissions(caller);
    userProfiles.remove(user);
  };

  // Follower system
  let followers = Map.empty<Principal, List.List<Principal>>();
  let following = Map.empty<Principal, List.List<Principal>>();

  // Follow another user - requires user permissions
  public shared ({ caller }) func followUser(target : Principal) : async () {
    checkUserPermissions(caller);
    if (caller == target) {
      Runtime.trap("error: Cannot follow yourself");
    };
    addFollower(target, caller);
    addFollowing(caller, target);
  };

  // Unfollow a user - requires user permissions, admin cannot be unfollowed
  public shared ({ caller }) func unfollowUser(target : Principal) : async () {
    checkUserPermissions(caller);
    // Prevent unfollowing admin
    if (AccessControl.isAdmin(accessControlState, target)) {
      Runtime.trap("error: Cannot unfollow admin");
    };
    removeFollower(target, caller);
    removeFollowing(caller, target);
  };

  // Get followers of a user
  public query ({ caller }) func getFollowers(user : Principal) : async [Principal] {
    checkUserPermissions(caller);
    switch (followers.get(user)) {
      case (null) { [] };
      case (?fList) { fList.toArray() };
    };
  };

  // Get following users of a user
  public query ({ caller }) func getFollowing(user : Principal) : async [Principal] {
    checkUserPermissions(caller);
    switch (following.get(user)) {
      case (null) { [] };
      case (?fList) { fList.toArray() };
    };
  };

  // Helper functions for updating followers/following
  func addFollower(user : Principal, target : Principal) {
    let currentFollowers = switch (followers.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?fList) { fList };
    };
    currentFollowers.add(target);
    followers.add(user, currentFollowers);
  };

  func removeFollower(user : Principal, target : Principal) {
    let currentFollowers = switch (followers.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?fList) { fList };
    };
    let newFollowers = currentFollowers.filter(func(f) { f != target });
    followers.add(user, newFollowers);
  };

  func addFollowing(user : Principal, target : Principal) {
    let currentFollowing = switch (following.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?fList) { fList };
    };
    currentFollowing.add(target);
    following.add(user, currentFollowing);
  };

  func removeFollowing(user : Principal, target : Principal) {
    let currentFollowing = switch (following.get(user)) {
      case (null) { List.empty<Principal>() };
      case (?fList) { fList };
    };
    let newFollowing = currentFollowing.filter(func(f) { f != target });
    following.add(user, newFollowing);
  };

  // Post system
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
    let newPost : Post = {
      id = postId;
      author = caller;
      content;
    };
    posts.add(postId, newPost);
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

  // Delete own post - requires ownership verification
  public shared ({ caller }) func deletePost(id : Nat) : async () {
    checkUserPermissions(caller);
    switch (posts.get(id)) {
      case (null) {
        Runtime.trap("error: Post not found");
      };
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

  // Notifications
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
      func(notif) { notif.recipient == caller },
    );
  };

  public shared ({ caller }) func sendNotification(recipient : Principal, message : Text) : async Nat {
    checkUserPermissions(caller);
    let notifId = nextNotificationId + 1;
    let notification : Notification = {
      id = notifId;
      recipient;
      message;
    };
    notifications.add(notifId, notification);
    nextNotificationId += 1;
    notifId;
  };

  // Helper functions for access control checks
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
