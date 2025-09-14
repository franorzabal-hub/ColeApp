import { supabase, ExitPermission, Student } from '../config/supabase';

export class ExitsService {
  /**
   * Get exit permissions for user's children
   */
  static async getExitPermissions(
    userId: string,
    filter: 'all' | 'pending' | 'approved' | 'by_child' = 'all',
    studentId?: string
  ): Promise<ExitPermission[]> {
    try {
      // Get user's students
      const { data: relationships } = await supabase
        .from('family_relationships')
        .select('student_id')
        .eq('user_id', userId);

      const studentIds = relationships?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      let query = supabase
        .from('exit_permissions')
        .select(`
          *,
          student:students(
            *,
            person:people(*)
          ),
          requester:users(
            *,
            person:people(*)
          ),
          approver:users(
            *,
            person:people(*)
          )
        `)
        .order('exit_date', { ascending: false });

      // Apply filters
      if (studentId && filter === 'by_child') {
        query = query.eq('student_id', studentId);
      } else {
        query = query.in('student_id', studentIds);
      }

      if (filter === 'pending') {
        query = query.eq('status', 'pending');
      } else if (filter === 'approved') {
        query = query.eq('status', 'approved');
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching exit permissions:', error);
      return [];
    }
  }

  /**
   * Get single exit permission
   */
  static async getExitPermissionById(permissionId: string): Promise<ExitPermission | null> {
    try {
      const { data, error } = await supabase
        .from('exit_permissions')
        .select(`
          *,
          student:students(
            *,
            person:people(*),
            campus:campuses(*)
          ),
          requester:users(
            *,
            person:people(*)
          ),
          approver:users(
            *,
            person:people(*)
          )
        `)
        .eq('id', permissionId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching exit permission:', error);
      return null;
    }
  }

  /**
   * Request new exit permission
   */
  static async requestExitPermission(
    studentId: string,
    requestedBy: string,
    data: {
      authorizedPersonName: string;
      authorizedPersonDocument?: string;
      authorizedPersonPhone?: string;
      relationship?: string;
      exitDate: string;
      exitTime?: string;
      returnTime?: string;
      reason?: string;
      transportationMethod?: string;
    }
  ): Promise<string | null> {
    try {
      const { data: result, error } = await supabase.rpc('request_exit_permission', {
        p_student_id: studentId,
        p_requested_by: requestedBy,
        p_authorized_person_name: data.authorizedPersonName,
        p_authorized_person_document: data.authorizedPersonDocument,
        p_authorized_person_phone: data.authorizedPersonPhone,
        p_relationship: data.relationship,
        p_exit_date: data.exitDate,
        p_exit_time: data.exitTime,
        p_return_time: data.returnTime,
        p_reason: data.reason,
        p_transportation_method: data.transportationMethod,
      });

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('Error requesting exit permission:', error);
      return null;
    }
  }

  /**
   * Cancel exit permission request
   */
  static async cancelExitPermission(permissionId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('exit_permissions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', permissionId)
        .eq('status', 'pending');

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error cancelling exit permission:', error);
      return false;
    }
  }

  /**
   * Get upcoming exit permissions
   */
  static async getUpcomingExits(userId: string): Promise<ExitPermission[]> {
    try {
      // Get user's students
      const { data: relationships } = await supabase
        .from('family_relationships')
        .select('student_id')
        .eq('user_id', userId);

      const studentIds = relationships?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('exit_permissions')
        .select(`
          *,
          student:students(
            *,
            person:people(*)
          )
        `)
        .in('student_id', studentIds)
        .eq('status', 'approved')
        .gte('exit_date', today)
        .order('exit_date', { ascending: true })
        .limit(5);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching upcoming exits:', error);
      return [];
    }
  }

  /**
   * Get exit permission history for a student
   */
  static async getStudentExitHistory(studentId: string): Promise<ExitPermission[]> {
    try {
      const { data, error } = await supabase
        .from('exit_permissions')
        .select(`
          *,
          requester:users(
            *,
            person:people(*)
          ),
          approver:users(
            *,
            person:people(*)
          )
        `)
        .eq('student_id', studentId)
        .order('exit_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching student exit history:', error);
      return [];
    }
  }

  /**
   * Subscribe to exit permission updates
   */
  static subscribeToExitUpdates(
    studentIds: string[],
    callback: (permission: ExitPermission) => void
  ) {
    return supabase
      .channel('exit_permissions')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_permissions',
          filter: `student_id=in.(${studentIds.join(',')})`,
        },
        (payload) => {
          callback(payload.new as ExitPermission);
        }
      )
      .subscribe();
  }

  /**
   * Get authorized persons for a student
   */
  static async getAuthorizedPersons(studentId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('exit_permissions')
        .select('authorized_person_name, authorized_person_document, authorized_person_phone, relationship')
        .eq('student_id', studentId)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      // Deduplicate by person name
      const uniquePersons = Array.from(
        new Map(data?.map(p => [p.authorized_person_name, p]) || []).values()
      );

      return uniquePersons;
    } catch (error) {
      console.error('Error fetching authorized persons:', error);
      return [];
    }
  }

  /**
   * Validate exit permission (for school staff)
   */
  static async validateExitPermission(
    permissionId: string,
    validatedBy: string
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('exit_permissions')
        .update({
          validated_at: new Date().toISOString(),
          validated_by: validatedBy,
        })
        .eq('id', permissionId)
        .eq('status', 'approved');

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error validating exit permission:', error);
      return false;
    }
  }
}