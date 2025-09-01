import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../supabaseClient';
import { Profile, Notification as AppNotification } from '../types';
import { ServiceContext } from './ServiceContext';
import { Database } from '../database.types';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  notifications: AppNotification[];
  isAdmin: boolean;
  loading: boolean;
  refetchProfile: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, notifications: [], isAdmin: false, loading: true, refetchProfile: async () => {}, fetchNotifications: async () => {} });

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const { settings } = useContext(ServiceContext);

  // --- NEW Audio Logic ---
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);

  // Effect to unlock audio on first user interaction
  useEffect(() => {
    const unlockAudio = () => {
      if (!audioUnlockedRef.current) {
        // Create the audio element
        const audio = new Audio();
        // A tiny, silent audio clip to unlock the context. This is required by modern browsers.
        audio.src = 'data:audio/mp3;base64,SUQzBAAAAAABEVRYWFgAAAAtAAADY29tbWVudABCaWdTb3VuZEJhbmsuY29tIC8gTGFTb25vdGhlcXVlLm9yZwBURU5DAAAAHQAAA1N3aXRjaCBQbHVzIMKpIE5DSCBTb2Z0d2FyZQBUSVQyAAAABgAAAzIyMzUAVFNTRQAAAA8AAANMYXZmNTcuODMuMTAwAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVV1VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
        audio.volume = 0; // It's silent, but good practice
        audio.play().catch(() => {}); // Play and ignore errors, this is just for unlocking

        // Assign to ref and mark as unlocked
        audioPlayerRef.current = audio;
        audioUnlockedRef.current = true;
        
        // Cleanup listeners as they are only needed once
        window.removeEventListener('click', unlockAudio, { capture: true });
        window.removeEventListener('keydown', unlockAudio, { capture: true });
      }
    };

    // Use capture phase to ensure this runs before other click handlers that might stop propagation
    window.addEventListener('click', unlockAudio, { capture: true });
    window.addEventListener('keydown', unlockAudio, { capture: true });

    // Cleanup on component unmount
    return () => {
      window.removeEventListener('click', unlockAudio, { capture: true });
      window.removeEventListener('keydown', unlockAudio, { capture: true });
    };
  }, []); // Run only once

  const fetchProfile = useCallback(async (sessionUser: User) => {
    setProfileLoading(true);
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', sessionUser.id)
            .maybeSingle();

        if (error) {
            console.error('Error fetching profile:', error.message || error);
            setProfile(null);
        } else {
            setProfile(data as unknown as Profile | null);
        }
    } catch (e: any) {
        console.error('Error in profile fetch logic:', e.message || e);
        setProfile(null);
    } finally {
        setProfileLoading(false);
    }
  }, []);
  
  const fetchNotifications = useCallback(async (sessionUser: User) => {
    setNotificationsLoading(true);
    try {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', sessionUser.id)
            .order('created_at', { ascending: false });
        
        if (error) {
            if (error.code === '42P01') {
                console.warn('Notifications feature is unavailable. The "notifications" table is missing.');
                setNotifications([]);
            } else {
                throw error;
            }
        } else {
            setNotifications((data as unknown as AppNotification[]) || []);
        }
    } catch (e: any) {
        console.error('Error fetching notifications:', e.message || e);
        setNotifications([]);
    } finally {
        setNotificationsLoading(false);
    }
  }, []);

  // Effect for handling auth state changes
  useEffect(() => {
    setLoading(true);
    const getInitialSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        const sessionUser = session?.user ?? null;
        setUser(sessionUser);
        
        // Initial loading state is determined by fetches that run when user is set
        if (!sessionUser) {
            setProfileLoading(false);
            setNotificationsLoading(false);
        }
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
          setProfileLoading(false);
          setNotificationsLoading(false);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Effect for fetching user-dependent data
  useEffect(() => {
    if (user) {
      fetchProfile(user);
      fetchNotifications(user);
    } else {
      // Clear data on logout
      setProfile(null);
      setNotifications([]);
    }
  }, [user, fetchProfile, fetchNotifications]);
  
  // Realtime listener for new user notifications and sound playing
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`public:notifications:user_id=eq.${user.id}`)
      .on<Database['public']['Tables']['notifications']['Row']>(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setNotifications(prev => [payload.new as AppNotification, ...prev]);

          // --- MODIFIED Audio Logic ---
          const soundUrl = settings.user_notification_sound;
          if (soundUrl && audioPlayerRef.current) {
              audioPlayerRef.current.src = soundUrl;
              audioPlayerRef.current.volume = 1; // Set volume back to full in case it was changed
              audioPlayerRef.current.play().catch(e => console.warn("User notification audio playback failed:", e));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, settings.user_notification_sound]);

  // Effect to request notification permission when user logs in
  useEffect(() => {
    if (user && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission();
    }
  }, [user]);

  // Effect for managing combined loading state
  useEffect(() => {
      if (!profileLoading && !notificationsLoading) {
          setLoading(false);
      }
  }, [profileLoading, notificationsLoading]);


  const value = { 
      user, 
      profile,
      notifications,
      isAdmin: profile?.role === 'admin',
      loading,
      refetchProfile: () => user ? fetchProfile(user) : Promise.resolve(),
      fetchNotifications: () => user ? fetchNotifications(user) : Promise.resolve(),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
