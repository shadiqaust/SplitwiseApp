import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useGetMe } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, formatCurrency } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Search, Plus, HandCoins, MoreHorizontal, UserMinus, ShieldBan, ShieldOff, ChevronDown, ChevronUp } from "lucide-react";
import { AddExpenseWithFriendDialog } from "@/components/add-expense-with-friend-dialog";
import { SettleUpWithFriendDialog } from "@/components/settle-up-with-friend-dialog";
import { Link } from "wouter";
import { resolveAvatarUrl } from "@/lib/avatar-presets";

interface Friend {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  netBalance: number;
  balances: { currency: string; amount: number }[];
  sharedGroups: { id: number; name: string }[];
  isDirect: boolean;
}

interface UserResult {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
}

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("sw_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function FriendAvatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  if (avatarUrl) return <img src={resolveAvatarUrl(avatarUrl) ?? avatarUrl} alt={name} className="w-11 h-11 rounded-full object-cover flex-shrink-0" />;
  return (
    <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm flex-shrink-0">
      {initials}
    </div>
  );
}

function BalanceBadge({ balances }: { balances: { currency: string; amount: number }[] }) {
  const nonZero = (balances ?? []).filter((b) => Math.abs(b.amount) >= 0.01);
  if (nonZero.length === 0) {
    return <span className="text-sm text-muted-foreground whitespace-nowrap">settled up</span>;
  }
  return (
    <div className="text-right space-y-1.5">
      {nonZero.map((b) => {
        const isOwed = b.amount > 0;
        return (
          <div key={b.currency} className={cn(isOwed ? "text-green-600" : "text-red-500")}>
            <p className="text-[10px] font-medium uppercase tracking-wide leading-tight">
              {isOwed ? "owes you" : "you owe"}
            </p>
            <p className="text-sm font-bold whitespace-nowrap">
              {formatCurrency(Math.abs(b.amount), b.currency)}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function AddFriendDialog({ existingFriendIds }: { existingFriendIds: Set<number> }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users = [], isFetching } = useQuery<UserResult[]>({
    queryKey: ["user-search-friends", search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/users/search?${params}`, { headers: authHeaders() });
      if (!res.ok) throw new Error("Failed to load users");
      return res.json();
    },
    enabled: open,
    staleTime: 0,
    refetchInterval: false,
  });

  const addMutation = useMutation({
    mutationFn: async (friendId: number) => {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ friendId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to add friend");
      }
    },
    onSuccess: (_data, friendId) => {
      const user = users.find((u) => u.id === friendId);
      toast({ title: `${user?.name ?? "Friend"} added!` });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSearch(""); }}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus className="w-4 h-4 mr-2" /> Add Friend
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add a Friend</DialogTitle>
          <DialogDescription>Search for someone by name or email.</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            autoFocus
            className="pl-9"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="max-h-72 overflow-y-auto rounded-md border divide-y">
          {isFetching && users.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground text-center">Searching…</p>
          )}
          {!isFetching && users.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground text-center">
              {search ? "No users found." : "Start typing to search users."}
            </p>
          )}
          {users.map((user) => {
            const alreadyFriend = existingFriendIds.has(user.id);
            const isPending = addMutation.isPending && addMutation.variables === user.id;
            return (
              <div key={user.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted/40 transition-colors">
                <FriendAvatar name={user.name} avatarUrl={user.avatarUrl} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                {alreadyFriend ? (
                  <span className="text-xs text-muted-foreground">Friends</span>
                ) : (
                  <Button size="sm" variant="secondary" disabled={isPending} onClick={() => addMutation.mutate(user.id)}>
                    {isPending ? "Adding…" : "Add"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

type ConfirmAction = { type: "remove" | "block"; friend: Friend } | null;

function FriendActions({ friend, onAddExpense, onSettle }: {
  friend: Friend;
  onAddExpense: () => void;
  onSettle: () => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<ConfirmAction>(null);

  const removeMutation = useMutation({
    mutationFn: async (friendId: number) => {
      const res = await fetch(`/api/friends/${friendId}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to remove friend");
      }
    },
    onSuccess: (_data, _friendId) => {
      toast({ title: `${friend.name} removed from friends.` });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const blockMutation = useMutation({
    mutationFn: async (friendId: number) => {
      const res = await fetch(`/api/friends/${friendId}/block`, {
        method: "POST",
        headers: authHeaders(),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to block user");
      }
    },
    onSuccess: () => {
      toast({ title: `${friend.name} has been blocked.` });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  function handleConfirm() {
    if (!confirm) return;
    if (confirm.type === "remove") removeMutation.mutate(confirm.friend.id);
    else blockMutation.mutate(confirm.friend.id);
    setConfirm(null);
  }

  return (
    <>
      <div className="flex flex-row gap-1 shrink-0 items-center">
        <Button
          size="icon"
          variant="outline"
          className="h-8 w-8"
          title="Add expense"
          onClick={(e) => { e.stopPropagation(); onAddExpense(); }}
        >
          <Plus className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="h-8 w-8"
          title="Settle up"
          onClick={(e) => { e.stopPropagation(); onSettle(); }}
        >
          <HandCoins className="w-4 h-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="outline"
              className="h-8 w-8"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive gap-2"
              onClick={() => setConfirm({ type: "remove", friend })}
            >
              <UserMinus className="w-4 h-4" /> Remove from list
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive gap-2"
              onClick={() => setConfirm({ type: "block", friend })}
            >
              <ShieldBan className="w-4 h-4" /> Block
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <AlertDialog open={!!confirm} onOpenChange={(o) => { if (!o) setConfirm(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.type === "remove" ? "Remove friend?" : "Block this person?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.type === "remove"
                ? `${confirm.friend.name} will be removed from your friends list. You can add them again later.`
                : `${confirm?.friend.name} will be blocked and removed from your friends list. They will not be able to add you as a friend.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleConfirm}
            >
              {confirm?.type === "remove" ? "Remove" : "Block"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface BlockedUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

export function FriendsPage() {
  const [search, setSearch] = useState("");
  const [expenseFriend, setExpenseFriend] = useState<Friend | null>(null);
  const [settleFriend, setSettleFriend] = useState<Friend | null>(null);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const me = useGetMe();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: friends, isLoading, isError } = useQuery<Friend[]>({
    queryKey: ["friends"],
    queryFn: async () => {
      const res = await fetch("/api/friends", { headers: authHeaders() });
      if (!res.ok) throw new Error("Failed to load friends");
      return res.json();
    },
    staleTime: 30_000,
  });

  const { data: blockedUsers = [] } = useQuery<BlockedUser[]>({
    queryKey: ["friends-blocked"],
    queryFn: async () => {
      const res = await fetch("/api/friends/blocked", { headers: authHeaders() });
      if (!res.ok) throw new Error("Failed to load blocked users");
      return res.json();
    },
    staleTime: 30_000,
  });

  const unblockMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/friends/${userId}/block`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to unblock");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends-blocked"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      toast({ title: "User unblocked" });
    },
    onError: () => toast({ title: "Failed to unblock", variant: "destructive" }),
  });

  const filtered = useMemo(() => {
    if (!friends) return [];
    const q = search.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) => f.name.toLowerCase().includes(q) || f.email.toLowerCase().includes(q),
    );
  }, [friends, search]);

  const existingFriendIds = useMemo(() => new Set((friends ?? []).map((f) => f.id)), [friends]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">Friends</h1>
            <p className="text-muted-foreground text-sm mt-1">
              People you share groups with and your balance with each.
            </p>
          </div>
          <AddFriendDialog existingFriendIds={existingFriendIds} />
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search friends…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* States */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="flex items-center gap-4 py-4">
                  <Skeleton className="w-11 h-11 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-10 w-20" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {isError && <p className="text-destructive text-sm">Failed to load friends. Please try again.</p>}

        {!isLoading && friends?.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p className="text-lg font-medium mb-1">No friends yet</p>
              <p className="text-sm">Use "Add Friend" to connect with someone, or add members to a group.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && friends && friends.length > 0 && filtered.length === 0 && (
          <p className="text-muted-foreground text-sm text-center py-6">No friends match your search.</p>
        )}

        {filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((friend) => (
              <Card
                key={friend.id}
                className="hover:shadow-sm transition-shadow"
              >
                <CardContent className="py-4 px-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <Link
                      href={`/friends/${friend.id}`}
                      className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer"
                    >
                      <FriendAvatar name={friend.name} avatarUrl={friend.avatarUrl} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate hover:underline">
                          {friend.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {friend.email}
                        </p>
                        {friend.sharedGroups.length > 0 && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {friend.sharedGroups.map((g) => g.name).join(", ")}
                          </p>
                        )}
                      </div>
                    </Link>
                    <div className="sm:hidden ml-auto">
                      <BalanceBadge balances={friend.balances ?? []} />
                    </div>
                  </div>
                  <div className="hidden sm:block">
                    <BalanceBadge balances={friend.balances ?? []} />
                  </div>
                  <FriendActions
                    friend={friend}
                    onAddExpense={() => setExpenseFriend(friend)}
                    onSettle={() => setSettleFriend(friend)}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Blocked users section */}
        {blockedUsers.length > 0 && (
          <div className="border rounded-lg overflow-hidden">
            <button
              onClick={() => setBlockedOpen((o) => !o)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShieldBan className="w-4 h-4" />
                Blocked users ({blockedUsers.length})
              </span>
              {blockedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {blockedOpen && (
              <div className="divide-y">
                {blockedUsers.map((u) => {
                  const initials = u.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
                  return (
                    <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                      {u.avatarUrl ? (
                        <img src={resolveAvatarUrl(u.avatarUrl) ?? u.avatarUrl} alt={u.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-semibold text-xs flex-shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{u.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 flex-shrink-0"
                        disabled={unblockMutation.isPending}
                        onClick={() => unblockMutation.mutate(u.id)}
                      >
                        <ShieldOff className="w-3.5 h-3.5" />
                        Unblock
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {expenseFriend && me.data?.id && (
          <AddExpenseWithFriendDialog
            friends={[expenseFriend]}
            currentUserId={me.data.id}
            open
            onOpenChange={(o) => {
              if (!o) setExpenseFriend(null);
            }}
          />
        )}

        {settleFriend && me.data?.id && (
          <SettleUpWithFriendDialog
            friend={settleFriend}
            currentUserId={me.data.id}
            netBalance={settleFriend.netBalance}
            balances={settleFriend.balances}
            open
            onOpenChange={(o) => {
              if (!o) setSettleFriend(null);
            }}
          />
        )}
      </div>
    </Layout>
  );
}
