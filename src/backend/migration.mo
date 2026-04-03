import Map "mo:core/Map";
import Principal "mo:core/Principal";
import List "mo:core/List";
import AccessControl "authorization/access-control";

module {
  // Notification type for migrated state
  type Notification = {
    id : Nat;
    recipient : Principal.Principal;
    message : Text;
  };

  // Post type for migrated state
  type Post = {
    id : Nat;
    author : Principal.Principal;
    content : Text;
  };

  // User profile type for migrated state
  type UserProfile = {
    name : Text;
  };

  // Old (empty) to new actor type mapping for migration
  type OldActor = {};
  type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    userProfiles : Map.Map<Principal.Principal, UserProfile>;
    posts : Map.Map<Nat, Post>;
    followers : Map.Map<Principal.Principal, List.List<Principal.Principal>>;
    following : Map.Map<Principal.Principal, List.List<Principal.Principal>>;
    notifications : Map.Map<Nat, Notification>;
    nextPostId : Nat;
    nextNotificationId : Nat;
  };

  // Migration function to initialize new state
  public func run(old : OldActor) : NewActor {
    {
      accessControlState = AccessControl.initState();
      userProfiles = Map.empty<Principal.Principal, UserProfile>();
      posts = Map.empty<Nat, Post>();
      followers = Map.empty<Principal.Principal, List.List<Principal.Principal>>();
      following = Map.empty<Principal.Principal, List.List<Principal.Principal>>();
      notifications = Map.empty<Nat, Notification>();
      nextPostId = 0;
      nextNotificationId = 0;
    };
  };
};
