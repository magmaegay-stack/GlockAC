"use client"
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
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
    CalendarClock,
    CirclePower,
    Copy,
    Eye,
    EyeOff,
    Key,
    Network,
    RefreshCcw,
    Shield,
    Settings,
    Users,
    Trash,
    Server,
    Globe,
    Clock,
    ExternalLink,
    Pen,
    CheckCircle2,
    AlertTriangle,
    ChevronRight,
    Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notifications";
import { cn } from "@/lib/utils";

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
import { Badge } from "@/components/ui/badge";
import { formatColorText } from "@/components/formatColorText";

export default function ServerOverview({ params }: { params: { licenseId: string; }; }) {
    const licenseId = params.licenseId
    const [licenseData, setLicenseData] = useState<any>([])
    const [newServerName, setNewServerName] = useState<string>("")
    const [showLicenseKey, setShowLicenseKey] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const { data: session } = useSession();

    const getServerInfo = async () => {
        if (!session?.user.id) return;
        setIsLoading(true);

        try {
            const response = await fetch('/api/license/info', {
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
                if (data.error || !data.license) {
                    setLicenseData([])
                    return;
                }

                setLicenseData(data.license)
                setNewServerName(data.license.serverName || "");
                return;
            }

            setLicenseData([])
        } catch (error) {
            console.error('Error getting server info', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        getServerInfo()
    }, [session?.user.id])

    const calculateServerExpiration = (serverExpiration: string | number) => {
        if (!serverExpiration) return "Unknown";
        if (licenseData.licenseKey?.includes("lifetime")) return "Never";

        serverExpiration = Number(licenseData.serverExpiration)

        const date = new Date(serverExpiration * 1000)
        if (!date.getTime()) return "Never";

        return formatDistanceToNow(date, { addSuffix: true, includeSeconds: true }) || "Never"
    }

    const getExpirationStatus = () => {
        if (!licenseData.serverExpiration) return "text-muted-foreground";

        const expiration = Number(licenseData.serverExpiration) * 1000;
        const now = Date.now();
        const timeLeft = expiration - now;

        if (timeLeft > 30 * 24 * 60 * 60 * 1000) return "text-green-500";
        if (timeLeft > 7 * 24 * 60 * 60 * 1000) return "text-yellow-500";
        return "text-red-500";
    }

    const getExpirationBg = () => {
        if (!licenseData.serverExpiration) return "from-gray-500/5 border-gray-500/20";

        const expiration = Number(licenseData.serverExpiration) * 1000;
        const now = Date.now();
        const timeLeft = expiration - now;

        if (timeLeft > 30 * 24 * 60 * 60 * 1000) return "from-green-500/10 border-green-500/25";
        if (timeLeft > 7 * 24 * 60 * 60 * 1000) return "from-yellow-500/10 border-yellow-500/25";
        return "from-red-500/10 border-red-500/25";
    }

    const deleteServer = async (licenseId: string) => {
        try {
            const response = await fetch('/api/license/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    licenseId: licenseId,
                }),
            });

            if (response.ok) {
                window.location.href = "/dashboard"
                notify("Server", "Server deleted successfully.")
            } else {
                notify("Server", "Failed to delete server, please try again.")
                return;
            }

        } catch (error) {
            console.error('Error deleting server', error);
        }
    }

    const EditServerName = async (newServerName: string) => {
        if (!session?.user.id) return;

        if (!newServerName || newServerName.length < 3 || newServerName.length > 30) {
            notify("Server", "The server name is too short or too long.")
            return;
        }

        try {
            const response = await fetch('/api/server/editServerName', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    licenseId: licenseId,
                    serverName: newServerName,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.error || data.message) {
                    notify("Server", "Failed to edit server name, please try again.")
                    return;
                }
            } else {
                notify("Server", "Failed to edit server name, please try again.")
                return;
            }

            getServerInfo()
            notify("Server", "You successfully changed the server name.")
        } catch (error) {
            console.error('Error editing server name', error);
        }
    }

    const ResetIP = async () => {
        if (!session?.user.id) return;

        try {
            const response = await fetch('/api/server/resetIP', {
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
                if (data.error || data.message) {
                    notify("Server", "Failed to reset IP Address, please try again.")
                    return;
                }
            } else {
                notify("Server", "Failed to reset IP Address, please try again.")
                return;
            }

            getServerInfo()
            notify("Server", "You successfully resetted the IP Address.")
        } catch (error) {
            console.error('Error resetting IP Address', error);
        }
    }

    const expirationStatus = getExpirationStatus();
    const expirationBg = getExpirationBg();

    if (isLoading) {
        return (
            <ContentLayout title="Server Overview">
                <div className="flex items-center justify-center h-[70dvh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            </ContentLayout>
        );
    }

    return (
        <ContentLayout title="Server Overview">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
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
                            <BreadcrumbPage>Overview</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </motion.div>

            <div className="mt-6 space-y-6">

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                >
                    <div className={`rounded-[2rem] overflow-hidden border border-primary/10`}>
                        <div className={`${(!licenseData.bannerUrl || licenseData.bannerUrl === "") ? 'bg-gradient-to-r from-primary/90 via-primary to-blue-600/90' : ''} px-6 py-6 relative`}>
                            {(licenseData.bannerUrl && licenseData.bannerUrl !== "") && (
                                <>
                                    <div
                                        className="absolute inset-0 bg-cover bg-center z-0"
                                        style={{
                                            backgroundImage: `url(${licenseData.bannerUrl})`,
                                            backgroundSize: 'cover',
                                            opacity: 0.8
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/60 to-black/50 z-0" />
                                </>
                            )}

                            <div className="relative z-10 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 backdrop-blur-sm">
                                        <Server className="h-7 w-7 text-white" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h2 className="text-2xl font-bold text-white">
                                                {formatColorText(licenseData.serverName || "Unknown Server")}
                                            </h2>
                                            {licenseData.isOwner && (
                                                <Badge className="rounded-full bg-white/20 text-white border-0 text-xs font-normal">Owner</Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 mt-1.5">
                                            <span className="flex items-center gap-1.5 text-white/80 text-sm">
                                                <span className="w-2 h-2 rounded-full bg-green-400 shadow-lg shadow-green-400/50" />
                                                Online
                                            </span>
                                            {licenseData.serverIp && (
                                                <span className="text-white/50 text-sm font-mono">{licenseData.serverIp}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-card/50 backdrop-blur">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/[0.03] border border-primary/[0.07]">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                        <Globe className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground font-medium">IP Address</p>
                                        <p className="font-mono text-sm font-semibold mt-0.5 truncate">{licenseData.serverIp || "Not Set"}</p>
                                        {licenseData.isOwner && (
                                            <Button variant="link" size="sm" onClick={ResetIP} className="h-auto p-0 text-xs text-primary mt-0.5">
                                                <CirclePower className="h-3 w-3 mr-1" /> Reset
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <div className={`flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br ${expirationBg}`}>
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                        <CalendarClock className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground font-medium">Expiration</p>
                                        <p className={cn("text-sm font-semibold mt-0.5 flex items-center gap-1.5", expirationStatus)}>
                                            {calculateServerExpiration(licenseData.serverExpiration) === "Never" ? (
                                                <><CheckCircle2 className="h-3.5 w-3.5" /> Lifetime</>
                                            ) : (
                                                calculateServerExpiration(licenseData.serverExpiration)
                                            )}
                                        </p>
                                        {(licenseData.isOwner && !licenseData.licenseKey?.includes("lifetime")) && (
                                            <Link href="https://glockac.xyz/#pricing" target="_blank">
                                                <Button variant="link" size="sm" className="h-auto p-0 text-xs text-primary mt-0.5">
                                                    <ExternalLink className="h-3 w-3 mr-1" /> Renew
                                                </Button>
                                            </Link>
                                        )}
                                    </div>
                                </div>

                                {(licenseData.isOwner || licenseData.isDeveloper) && (
                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/[0.03] border border-primary/[0.07]">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                            <Key className="h-5 w-5 text-primary" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs text-muted-foreground font-medium">License Key</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <p className="font-mono text-xs truncate flex-1">
                                                    {showLicenseKey ? licenseData.licenseKey : (licenseData.licenseKey || "Unknown").replace(/./g, '*')}
                                                </p>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 rounded-lg shrink-0"
                                                    onClick={() => setShowLicenseKey(!showLicenseKey)}
                                                >
                                                    {showLicenseKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                </Button>
                                            </div>
                                            <Button
                                                variant="link"
                                                size="sm"
                                                className="h-auto p-0 text-xs text-primary mt-0.5"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(licenseData.licenseKey || "Unknown");
                                                    notify("Server", "Key copied to clipboard.")
                                                }}
                                            >
                                                <Copy className="h-3 w-3 mr-1" /> Copy
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {(licenseData.isOwner || licenseData.isDeveloper) && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.2 }}
                    >
                        <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <h3 className="font-bold">Quick Actions</h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">Manage your server</p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <Shield className="h-4 w-4 text-primary" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                {(licenseData.isOwner || licenseData.isDeveloper) && (
                                    <Link href={`/server/${licenseId}/configuration`}>
                                        <Button
                                            variant="outline"
                                            className="w-full rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                        >
                                            <Settings className="h-5 w-5 text-primary" />
                                            <span className="text-[11px] font-medium">Configure</span>
                                        </Button>
                                    </Link>
                                )}

                                <Link href={`/server/${licenseId}/members`}>
                                    <Button
                                        variant="outline"
                                        className="w-full rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                    >
                                        <Users className="h-5 w-5 text-primary" />
                                        <span className="text-[11px] font-medium">Permissions</span>
                                    </Button>
                                </Link>

                                {licenseData.isOwner && (
                                    <Button
                                        variant="outline"
                                        onClick={ResetIP}
                                        className="rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                    >
                                        <CirclePower className="h-5 w-5 text-primary" />
                                        <span className="text-[11px] font-medium">Reset IP</span>
                                    </Button>
                                )}

                                {licenseData.isOwner && (
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                            >
                                                <Pen className="h-5 w-5 text-primary" />
                                                <span className="text-[11px] font-medium">Rename</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="rounded-[2rem]">
                                            <DialogHeader>
                                                <DialogTitle>Edit server name</DialogTitle>
                                                <DialogDescription>Rename your server.</DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="name">New Name</Label>
                                                    <Input
                                                        id="name"
                                                        placeholder="Enter server name"
                                                        value={newServerName}
                                                        onChange={(e) => { setNewServerName(e.target.value) }}
                                                        className="rounded-xl"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter className="flex gap-2">
                                                <DialogClose asChild>
                                                    <Button variant="outline" className="rounded-full">Cancel</Button>
                                                </DialogClose>
                                                <Button onClick={() => { EditServerName(newServerName) }} className="rounded-full">Save</Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                )}

                                {(licenseData.isOwner || licenseData.isDeveloper) && (
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            navigator.clipboard.writeText(licenseData.licenseKey || "Unknown");
                                            notify("Server", "Key copied to clipboard.")
                                        }}
                                        className="rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                    >
                                        <Copy className="h-5 w-5 text-primary" />
                                        <span className="text-[11px] font-medium">Copy Key</span>
                                    </Button>
                                )}

                                {(licenseData.isOwner && !licenseData.licenseKey?.includes("lifetime")) && (
                                    <Link href="https://glockac.xyz/#pricing" target="_blank">
                                        <Button
                                            variant="outline"
                                            className="w-full rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                        >
                                            <RefreshCcw className="h-5 w-5 text-primary" />
                                            <span className="text-[11px] font-medium">Renew</span>
                                        </Button>
                                    </Link>
                                )}

                                {licenseData.isOwner && (
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="destructive"
                                                className="w-full rounded-2xl h-20 flex flex-col items-center justify-center gap-1.5"
                                            >
                                                <Trash className="h-5 w-5" />
                                                <span className="text-[11px] font-medium">Delete</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="rounded-[2rem]">
                                            <DialogHeader>
                                                <DialogTitle>Are you sure?</DialogTitle>
                                                <DialogDescription>
                                                    This will delete the server and all of its data. This action cannot be undone.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <DialogFooter className="flex gap-2">
                                                <DialogClose asChild>
                                                    <Button variant="outline" className="rounded-full">Cancel</Button>
                                                </DialogClose>
                                                <Button variant="destructive" className="rounded-full" onClick={() => deleteServer(licenseData.id)}>Delete</Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </ContentLayout>
    );
}
