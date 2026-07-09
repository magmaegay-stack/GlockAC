"use client"
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { formatDistanceToNow } from 'date-fns';

import { ContentLayout } from "@/components/content-layout";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import {
    Copy,
    Pen,
    RefreshCcw,
    Trash,
    UserPlus,
    Users,
    Shield,
    AlertCircle,
    CheckCircle2,
    Code,
    Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notifications";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DialogClose } from "@radix-ui/react-dialog";
import { Badge } from "@/components/ui/badge"
import { MultiSelect } from "@/components/ui/multi-select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export default function ServerMembers({ params }: { params: { licenseId: string; }; }) {
    const licenseId = params.licenseId;
    const { data: session } = useSession();

    const [members, setMembers] = useState<any[]>([]);
    const [memberDiscordId, setMemberDiscordId] = useState<string>("");
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editingMemberId, setEditingMemberId] = useState<number | null>(null);

    const addDialogRef = useRef<HTMLButtonElement>(null);
    const editDialogRef = useRef<HTMLButtonElement>(null);
    const dialogCloseRef = useRef<HTMLButtonElement>(null);

    const getMembers = async () => {
        if (!session?.user.id) return;
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/server/member/get', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    licenseId: licenseId,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.error || !data.members) {
                    setMembers([]);
                    setError("Failed to load members. Please try again.");
                    return;
                }

                setMembers(data.members);
            } else {
                setMembers([]);
                setError("Failed to load members. Server returned an error.");
            }
        } catch (error) {
            console.error('Error getting members', error);
            setError("An unexpected error occurred. Please try again.");
            setMembers([]);
        } finally {
            setIsLoading(false);
        }
    }

    const newMember = async (memberId: string, permissions: string[]) => {
        if (!session?.user.id) return;
        setIsSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch('/api/server/member/new', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    memberId: memberId,
                    licenseId: licenseId,
                    permissions: permissions
                }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.error || data.message) {
                    setError("Failed to add member. Please check the Discord ID and try again.");
                    notify("Error", "An error occurred while adding the member.", "redirect", "Try Again", "");
                    return;
                }

                setSuccess("Member added successfully!");
                notify("Success", "The member has been successfully added to your server.");
                setMemberDiscordId("");
                setSelectedPermissions([]);
                getMembers();

                if (dialogCloseRef.current) {
                    dialogCloseRef.current.click();
                }
            } else {
                setError("Server returned an error. Please try again.");
                notify("Error", "An error occurred while adding the member.", "redirect", "Try Again", "");
            }
        } catch (error) {
            console.error('Error adding member', error);
            setError("An unexpected error occurred. Please try again.");
            notify("Error", "An error occurred while adding the member.", "redirect", "Try Again", "");
        } finally {
            setIsSubmitting(false);
        }
    }

    const deleteMember = async (memberId: number) => {
        if (!session?.user.id) return;
        setError(null);

        try {
            const response = await fetch('/api/server/member/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    memberId: memberId,
                    licenseId: licenseId,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.error || data.message) {
                    notify("Error", "An error occurred while deleting the member. Please try again.");
                    return;
                }

                notify("Success", "The member has been successfully removed from your server.");
                getMembers();
            } else {
                notify("Error", "An error occurred while deleting the member. Please try again.");
            }
        } catch (error) {
            console.error('Error deleting member', error);
            notify("Error", "An unexpected error occurred while deleting the member.");
        }
    }

    const updateMember = async (memberId: number, permissions: string[]) => {
        if (!session?.user.id) return;
        setIsSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch('/api/server/member/update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    memberId: memberId,
                    licenseId: licenseId,
                    permissions: permissions
                }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.error) {
                    setError("Failed to update member. Please try again.");
                    notify("Error", "An error occurred while updating the member.", "redirect", "Try Again", "");
                    return;
                }

                setSuccess("Member updated successfully!");
                notify("Success", "The member has been successfully updated.");
                getMembers();
                resetForm();

                if (dialogCloseRef.current) {
                    dialogCloseRef.current.click();
                }
            } else {
                setError("Server returned an error. Please try again.");
                notify("Error", "An error occurred while updating the member.", "redirect", "Try Again", "");
            }
        } catch (error) {
            console.error('Error updating member', error);
            setError("An unexpected error occurred. Please try again.");
            notify("Error", "An error occurred while updating the member.", "redirect", "Try Again", "");
        } finally {
            setIsSubmitting(false);
        }
    }

    const handleEditMember = (member: any) => {
        setIsEditing(true);
        setEditingMemberId(member.id);
        setMemberDiscordId(member.memberId);

        const permissions = [];
        if (member.isAdmin) permissions.push("isAdmin");
        if (member.isDeveloper) permissions.push("isDeveloper");
        setSelectedPermissions(permissions);

        setError(null);
        setSuccess(null);

        if (editDialogRef.current) {
            editDialogRef.current.click();
        }
    };

    const resetForm = () => {
        setMemberDiscordId("");
        setSelectedPermissions([]);
        setError(null);
        setSuccess(null);
        setIsEditing(false);
        setEditingMemberId(null);
    };

    useEffect(() => {
        getMembers();
    }, [session?.user.id]);

    return (
        <ContentLayout title="Server Members">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink asChild>
                                <Link href="/">Home</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbLink>
                                <Link href={`/server/${licenseId}`}>Server</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>Members</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </motion.div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
                <motion.div
                    className="lg:col-span-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                >
                    <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 overflow-hidden">
                        <div className="p-6 border-b border-primary/10">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Users className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold">Team Members</h2>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {members.length} member{members.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                </div>
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button className="rounded-full h-10" ref={addDialogRef} onClick={resetForm}>
                                            <UserPlus className="mr-2 h-4 w-4" />
                                            Add Member
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                                        <DialogHeader>
                                            <DialogTitle>Add New Member</DialogTitle>
                                            <DialogDescription>
                                                Add team members to your server and set their permissions.
                                            </DialogDescription>
                                        </DialogHeader>
                                        {error && (
                                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-sm text-red-500">
                                                <AlertCircle className="h-4 w-4 shrink-0" />
                                                {error}
                                            </div>
                                        )}
                                        {success && (
                                            <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-sm text-green-500">
                                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                                {success}
                                            </div>
                                        )}
                                        <div className="grid gap-4 py-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="discord-id">Discord ID</Label>
                                                <Input
                                                    id="discord-id"
                                                    className="rounded-xl"
                                                    placeholder="746079627751063644"
                                                    value={memberDiscordId}
                                                    onChange={(e) => { setMemberDiscordId(e.target.value) }}
                                                />
                                                <p className="text-xs text-muted-foreground">Enter the Discord ID of the user you want to add.</p>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label>Permissions</Label>
                                                <MultiSelect
                                                    options={[
                                                        { value: "isAdmin", label: "Administrator" },
                                                        { value: "isDeveloper", label: "Developer" },
                                                    ]}
                                                    selected={selectedPermissions}
                                                    onChange={setSelectedPermissions}
                                                    className="w-full"
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    Administrator can access admin panel, developers can access configuration and license key.
                                                </p>
                                            </div>
                                        </div>
                                        <DialogFooter className="flex gap-2">
                                            <DialogClose asChild>
                                                <Button variant="outline" onClick={resetForm} className="rounded-full">Cancel</Button>
                                            </DialogClose>
                                            <Button
                                                onClick={() => newMember(memberDiscordId, selectedPermissions)}
                                                disabled={isSubmitting || !memberDiscordId || selectedPermissions.length === 0}
                                                className="rounded-full"
                                            >
                                                {isSubmitting ? "Adding..." : "Add Member"}
                                            </Button>
                                            <DialogClose asChild>
                                                <Button className="hidden" ref={dialogCloseRef} variant="outline">Close</Button>
                                            </DialogClose>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>

                        <div>
                            {isLoading ? (
                                <div className="p-6 space-y-4">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <Skeleton className="h-10 w-10 rounded-full" />
                                                <div className="space-y-2">
                                                    <Skeleton className="h-4 w-[150px] sm:w-[250px]" />
                                                    <Skeleton className="h-3 w-[100px] sm:w-[150px]" />
                                                </div>
                                            </div>
                                            <Skeleton className="h-9 w-24 rounded-full" />
                                        </div>
                                    ))}
                                </div>
                            ) : members.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <Users className="h-12 w-12 text-muted-foreground/30 mb-4" />
                                    <h3 className="font-semibold">No members</h3>
                                    <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                                        Add your first team member to manage server access.
                                    </p>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button className="mt-6 rounded-full" onClick={resetForm}>
                                                <UserPlus className="mr-2 h-4 w-4" />
                                                Add First Member
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                                            <DialogHeader>
                                                <DialogTitle>Add New Member</DialogTitle>
                                                <DialogDescription>Add team members to your server.</DialogDescription>
                                            </DialogHeader>
                                            {error && (
                                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-sm text-red-500">
                                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                                    {error}
                                                </div>
                                            )}
                                            <div className="grid gap-4 py-4">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="discord-id-empty">Discord ID</Label>
                                                    <Input
                                                        id="discord-id-empty"
                                                        className="rounded-xl"
                                                        placeholder="746079627751063644"
                                                        value={memberDiscordId}
                                                        onChange={(e) => setMemberDiscordId(e.target.value)}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label>Permissions</Label>
                                                    <MultiSelect
                                                        options={[
                                                            { value: "isAdmin", label: "Administrator" },
                                                            { value: "isDeveloper", label: "Developer" },
                                                        ]}
                                                        selected={selectedPermissions}
                                                        onChange={setSelectedPermissions}
                                                        className="w-full"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter className="flex gap-2">
                                                <DialogClose asChild>
                                                    <Button variant="outline" onClick={resetForm} className="rounded-full">Cancel</Button>
                                                </DialogClose>
                                                <Button
                                                    onClick={() => newMember(memberDiscordId, selectedPermissions)}
                                                    disabled={isSubmitting || !memberDiscordId || selectedPermissions.length === 0}
                                                    className="rounded-full"
                                                >
                                                    {isSubmitting ? "Adding..." : "Add Member"}
                                                </Button>
                                                <DialogClose asChild>
                                                    <Button className="hidden" ref={dialogCloseRef} variant="outline">Close</Button>
                                                </DialogClose>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            ) : (
                                <motion.div
                                    variants={container}
                                    initial="hidden"
                                    animate="show"
                                >
                                    {/* Mobile cards */}
                                    <div className="block sm:hidden divide-y divide-primary/10">
                                        {members.map((member: any, index) => (
                                            <motion.div key={member.id} variants={item} className="p-4 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-10 w-10 border border-primary/20">
                                                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                                                {member.memberId.substring(0, 2)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <div className="font-medium text-sm flex items-center gap-1.5">
                                                                {member.memberId}
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-5 w-5 rounded-full"
                                                                    onClick={() => {
                                                                        navigator.clipboard.writeText(member.memberId);
                                                                        notify("Copied", "Discord ID copied to clipboard");
                                                                    }}
                                                                >
                                                                    <Copy className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                Added {formatDistanceToNow(new Date(member.createdAt), { addSuffix: true })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {member.isAdmin && (
                                                        <Badge className="rounded-full bg-primary/10 text-primary text-[11px] py-0.5">
                                                            <Shield className="mr-1 h-3 w-3" />
                                                            Admin
                                                        </Badge>
                                                    )}
                                                    {member.isDeveloper && (
                                                        <Badge className="rounded-full bg-secondary/10 text-secondary text-[11px] py-0.5">
                                                            <Code className="mr-1 h-3 w-3" />
                                                            Developer
                                                        </Badge>
                                                    )}
                                                    {!member.isAdmin && !member.isDeveloper && (
                                                        <Badge variant="outline" className="rounded-full text-[11px] py-0.5 text-muted-foreground">
                                                            No Permissions
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex justify-end gap-2 pt-1">
                                                    <Button variant="outline" size="sm" className="h-8 px-4 rounded-full text-xs" onClick={() => handleEditMember(member)}>
                                                        <Pen className="h-3.5 w-3.5 mr-1.5" />
                                                        Edit
                                                    </Button>
                                                    <Button variant="destructive" size="sm" className="h-8 px-4 rounded-full text-xs" onClick={() => deleteMember(member.id)}>
                                                        <Trash className="h-3.5 w-3.5 mr-1.5" />
                                                        Remove
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Desktop table */}
                                    <div className="hidden sm:block">
                                        <div className="divide-y divide-primary/10">
                                            <div className="grid grid-cols-12 gap-4 px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                                <div className="col-span-6">Member</div>
                                                <div className="col-span-3 text-center">Permissions</div>
                                                <div className="col-span-3 text-right">Actions</div>
                                            </div>
                                            {members.map((member: any, index) => (
                                                <motion.div
                                                    key={member.id}
                                                    variants={item}
                                                    className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-primary/[0.02] transition-colors"
                                                >
                                                    <div className="col-span-6">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-9 w-9 border border-primary/10">
                                                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                                                    {member.memberId.substring(0, 2)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <div className="font-medium text-sm flex items-center gap-1.5">
                                                                    {member.memberId}
                                                                    <TooltipProvider>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="icon"
                                                                                    className="h-6 w-6 rounded-full opacity-0 hover:opacity-100 transition-opacity"
                                                                                    onClick={() => {
                                                                                        navigator.clipboard.writeText(member.memberId);
                                                                                        notify("Copied", "Discord ID copied to clipboard");
                                                                                    }}
                                                                                >
                                                                                    <Copy className="h-3.5 w-3.5" />
                                                                                </Button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="rounded-xl">
                                                                                <p>Copy Discord ID</p>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Added {formatDistanceToNow(new Date(member.createdAt), { addSuffix: true })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-span-3 flex justify-center gap-1.5">
                                                        {member.isAdmin && (
                                                            <Badge className="rounded-full bg-primary/10 text-primary text-[11px] py-0.5">
                                                                <Shield className="mr-1 h-3 w-3" />
                                                                Admin
                                                            </Badge>
                                                        )}
                                                        {member.isDeveloper && (
                                                            <Badge className="rounded-full bg-secondary/10 text-secondary text-[11px] py-0.5">
                                                                <Code className="mr-1 h-3 w-3" />
                                                                Developer
                                                            </Badge>
                                                        )}
                                                        {!member.isAdmin && !member.isDeveloper && (
                                                            <Badge variant="outline" className="rounded-full text-[11px] py-0.5 text-muted-foreground">
                                                                None
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className="col-span-3 flex justify-end gap-2">
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button variant="outline" size="sm" className="h-8 px-3 rounded-full" onClick={() => handleEditMember(member)}>
                                                                        <Pen className="h-3.5 w-3.5" />
                                                                        <span className="ml-1.5 text-xs">Edit</span>
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent className="rounded-xl"><p>Edit permissions</p></TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button variant="destructive" size="sm" className="h-8 px-3 rounded-full" onClick={() => deleteMember(member.id)}>
                                                                        <Trash className="h-3.5 w-3.5" />
                                                                        <span className="ml-1.5 text-xs">Remove</span>
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent className="rounded-xl"><p>Remove member</p></TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>

                        {members.length > 0 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-primary/10 bg-primary/[0.02]">
                                <span className="text-sm text-muted-foreground">
                                    {members.length} member{members.length !== 1 ? 's' : ''}
                                </span>
                                <Button variant="ghost" size="sm" className="rounded-full gap-1.5 text-xs" onClick={getMembers}>
                                    <RefreshCcw className="h-3.5 w-3.5" />
                                    Refresh
                                </Button>
                            </div>
                        )}
                    </div>
                </motion.div>

                <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                >
                    <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-6">
                        <h3 className="font-bold text-sm flex items-center gap-2 mb-4">
                            <Shield className="h-4 w-4 text-primary" />
                            Permissions
                        </h3>
                        <div className="space-y-3">
                            <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
                                <div className="flex items-center gap-2 mb-1">
                                    <Badge className="rounded-full bg-primary/10 text-primary text-[11px] py-0">Admin</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">Full access to admin panel and all settings.</p>
                            </div>
                            <div className="p-3 rounded-xl bg-secondary/5 border border-secondary/10">
                                <div className="flex items-center gap-2 mb-1">
                                    <Badge className="rounded-full bg-secondary/10 text-secondary text-[11px] py-0">Developer</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">Access to license key, logs, and configuration.</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-6">
                        <h3 className="font-bold text-sm flex items-center gap-2 mb-3">
                            <AlertCircle className="h-4 w-4 text-amber-500" />
                            Security Tips
                        </h3>
                        <div className="space-y-2 text-xs text-muted-foreground">
                            {["Only add members you trust", "Review permissions regularly", "Remove inactive members", "Limit admin access"].map((tip, i) => (
                                <div key={i} className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500/50 mt-1.5 shrink-0" />
                                    {tip}
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            <Dialog>
                <DialogTrigger asChild>
                    <Button className="hidden" ref={editDialogRef}>Edit Member</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                    <DialogHeader>
                        <DialogTitle>Edit Member</DialogTitle>
                        <DialogDescription>Update team member permissions.</DialogDescription>
                    </DialogHeader>
                    {error && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-sm text-red-500">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-sm text-green-500">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            {success}
                        </div>
                    )}
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label>Discord ID</Label>
                            <Input
                                className="rounded-xl"
                                placeholder="746079627751063644"
                                value={memberDiscordId}
                                onChange={(e) => setMemberDiscordId(e.target.value)}
                                disabled
                            />
                            <p className="text-xs text-muted-foreground">Discord ID cannot be changed.</p>
                        </div>
                        <div className="grid gap-2">
                            <Label>Permissions</Label>
                            <MultiSelect
                                options={[
                                    { value: "isAdmin", label: "Administrator" },
                                    { value: "isDeveloper", label: "Developer" },
                                ]}
                                selected={selectedPermissions}
                                onChange={setSelectedPermissions}
                                className="w-full"
                            />
                        </div>
                    </div>
                    <DialogFooter className="flex gap-2">
                        <DialogClose asChild>
                            <Button variant="outline" onClick={resetForm} className="rounded-full">Cancel</Button>
                        </DialogClose>
                        <Button
                            onClick={() => {
                                if (editingMemberId !== null) {
                                    updateMember(editingMemberId, selectedPermissions);
                                }
                            }}
                            disabled={isSubmitting || selectedPermissions.length === 0}
                            className="rounded-full"
                        >
                            {isSubmitting ? "Updating..." : "Update"}
                        </Button>
                        <DialogClose asChild>
                            <Button className="hidden" ref={dialogCloseRef} variant="outline">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </ContentLayout>
    );
}
