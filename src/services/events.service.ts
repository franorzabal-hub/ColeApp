import { supabase, Event } from '../config/supabase';

export class EventsService {
  /**
   * Get events for current user
   */
  static async getEvents(
    userId: string,
    filter: 'all' | 'registered' | 'by_child' = 'all',
    studentId?: string
  ): Promise<Event[]> {
    try {
      // Get user's campuses
      const { data: campuses } = await supabase.rpc('get_user_campuses', {
        user_id: userId,
      });

      if (!campuses || campuses.length === 0) return [];

      let query = supabase
        .from('events')
        .select(`
          *,
          organizer:users(
            *,
            person:people(*)
          ),
          event_registrations!left(
            status,
            user_id
          )
        `)
        .in('campus_id', campuses)
        .eq('is_cancelled', false)
        .order('start_datetime', { ascending: true });

      // Apply filters
      if (filter === 'registered') {
        query = query.not('event_registrations', 'is', null);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Process registration status
      const eventsWithStatus = data?.map(event => ({
        ...event,
        registration_status: event.event_registrations?.find(
          (reg: any) => reg.user_id === userId
        )?.status || null,
      })) || [];

      return eventsWithStatus;
    } catch (error) {
      console.error('Error fetching events:', error);
      return [];
    }
  }

  /**
   * Get single event
   */
  static async getEventById(eventId: string, userId: string): Promise<Event | null> {
    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          organizer:users(
            *,
            person:people(*)
          ),
          location:locations(*),
          event_registrations!left(
            status,
            user_id
          )
        `)
        .eq('id', eventId)
        .single();

      if (error) throw error;

      // Get attendees count
      const { count } = await supabase
        .from('event_registrations')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', eventId)
        .eq('status', 'registered');

      return {
        ...data,
        registration_status: data.event_registrations?.find(
          (reg: any) => reg.user_id === userId
        )?.status || null,
        attendees_count: count || 0,
      };
    } catch (error) {
      console.error('Error fetching event:', error);
      return null;
    }
  }

  /**
   * Register for event
   */
  static async registerForEvent(
    eventId: string,
    userId: string,
    studentId?: string,
    numberOfGuests: number = 0
  ): Promise<boolean> {
    try {
      const { error } = await supabase.from('event_registrations').insert({
        event_id: eventId,
        user_id: userId,
        student_id: studentId,
        number_of_guests: numberOfGuests,
        status: 'registered',
      });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error registering for event:', error);
      return false;
    }
  }

  /**
   * Cancel event registration
   */
  static async cancelRegistration(eventId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('event_registrations')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
        })
        .eq('event_id', eventId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error cancelling registration:', error);
      return false;
    }
  }

  /**
   * Get events by date range
   */
  static async getEventsByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Event[]> {
    try {
      // Get user's campuses
      const { data: campuses } = await supabase.rpc('get_user_campuses', {
        user_id: userId,
      });

      if (!campuses || campuses.length === 0) return [];

      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          organizer:users(
            *,
            person:people(*)
          )
        `)
        .in('campus_id', campuses)
        .gte('start_datetime', startDate.toISOString())
        .lte('start_datetime', endDate.toISOString())
        .eq('is_cancelled', false)
        .order('start_datetime', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching events by date:', error);
      return [];
    }
  }

  /**
   * Get upcoming events
   */
  static async getUpcomingEvents(userId: string, limit: number = 5): Promise<Event[]> {
    try {
      // Get user's campuses
      const { data: campuses } = await supabase.rpc('get_user_campuses', {
        user_id: userId,
      });

      if (!campuses || campuses.length === 0) return [];

      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          organizer:users(
            *,
            person:people(*)
          )
        `)
        .in('campus_id', campuses)
        .gte('start_datetime', new Date().toISOString())
        .eq('is_cancelled', false)
        .order('start_datetime', { ascending: true })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching upcoming events:', error);
      return [];
    }
  }

  /**
   * Get event attendees
   */
  static async getEventAttendees(eventId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('event_registrations')
        .select(`
          *,
          user:users(
            *,
            person:people(*)
          ),
          student:students(
            *,
            person:people(*)
          )
        `)
        .eq('event_id', eventId)
        .eq('status', 'registered');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching attendees:', error);
      return [];
    }
  }

  /**
   * Subscribe to event updates
   */
  static subscribeToEvents(campusId: string, callback: (event: Event) => void) {
    return supabase
      .channel(`events:${campusId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'events',
          filter: `campus_id=eq.${campusId}`,
        },
        (payload) => {
          callback(payload.new as Event);
        }
      )
      .subscribe();
  }

  /**
   * Search events
   */
  static async searchEvents(query: string, userId: string): Promise<Event[]> {
    try {
      // Get user's campuses
      const { data: campuses } = await supabase.rpc('get_user_campuses', {
        user_id: userId,
      });

      if (!campuses || campuses.length === 0) return [];

      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          organizer:users(
            *,
            person:people(*)
          )
        `)
        .or(`title.ilike.%${query}%,description.ilike.%${query}%,location_text.ilike.%${query}%`)
        .in('campus_id', campuses)
        .eq('is_cancelled', false)
        .order('start_datetime', { ascending: true })
        .limit(20);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching events:', error);
      return [];
    }
  }
}