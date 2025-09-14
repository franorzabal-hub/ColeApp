import { supabase, Report, Student } from '../config/supabase';

export class ReportsService {
  /**
   * Get reports for user's children
   */
  static async getReports(
    userId: string,
    filter: 'all' | 'recent' | 'by_child' = 'all',
    studentId?: string
  ): Promise<Report[]> {
    try {
      // Get user's students
      const { data: relationships } = await supabase
        .from('family_relationships')
        .select('student_id')
        .eq('user_id', userId);

      const studentIds = relationships?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      let query = supabase
        .from('reports')
        .select(`
          *,
          student:students(
            *,
            person:people(*)
          ),
          generator:users(
            *,
            person:people(*)
          )
        `)
        .order('created_at', { ascending: false });

      // Apply filters
      if (studentId && filter === 'by_child') {
        query = query.eq('student_id', studentId);
      } else {
        query = query.in('student_id', studentIds);
      }

      if (filter === 'recent') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        query = query.gte('created_at', thirtyDaysAgo.toISOString());
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching reports:', error);
      return [];
    }
  }

  /**
   * Get single report
   */
  static async getReportById(reportId: string): Promise<Report | null> {
    try {
      const { data, error } = await supabase
        .from('reports')
        .select(`
          *,
          student:students(
            *,
            person:people(*),
            campus:campuses(*)
          ),
          generator:users(
            *,
            person:people(*)
          ),
          class:classes(*)
        `)
        .eq('id', reportId)
        .single();

      if (error) throw error;

      // Log access
      if (data) {
        await this.logReportAccess(reportId, await this.getCurrentUserId());
      }

      return data;
    } catch (error) {
      console.error('Error fetching report:', error);
      return null;
    }
  }

  /**
   * Get reports by type
   */
  static async getReportsByType(
    userId: string,
    type: 'grade_report' | 'behavior_report' | 'attendance_report' | 'general_report'
  ): Promise<Report[]> {
    try {
      // Get user's students
      const { data: relationships } = await supabase
        .from('family_relationships')
        .select('student_id')
        .eq('user_id', userId);

      const studentIds = relationships?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      const { data, error } = await supabase
        .from('reports')
        .select(`
          *,
          student:students(
            *,
            person:people(*)
          )
        `)
        .in('student_id', studentIds)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching reports by type:', error);
      return [];
    }
  }

  /**
   * Get reports for a specific period
   */
  static async getReportsByPeriod(
    userId: string,
    period: string,
    studentId?: string
  ): Promise<Report[]> {
    try {
      // Get user's students
      const { data: relationships } = await supabase
        .from('family_relationships')
        .select('student_id')
        .eq('user_id', userId);

      const studentIds = relationships?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      let query = supabase
        .from('reports')
        .select(`
          *,
          student:students(
            *,
            person:people(*)
          )
        `)
        .eq('period', period)
        .order('created_at', { ascending: false });

      if (studentId) {
        query = query.eq('student_id', studentId);
      } else {
        query = query.in('student_id', studentIds);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching reports by period:', error);
      return [];
    }
  }

  /**
   * Get latest report for each student
   */
  static async getLatestReports(userId: string): Promise<Report[]> {
    try {
      // Get user's students
      const { data: relationships } = await supabase
        .from('family_relationships')
        .select('student_id')
        .eq('user_id', userId);

      const studentIds = relationships?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      // Get latest report for each student
      const reports: Report[] = [];
      for (const studentId of studentIds) {
        const { data, error } = await supabase
          .from('reports')
          .select(`
            *,
            student:students(
              *,
              person:people(*)
            )
          `)
          .eq('student_id', studentId)
          .order('created_at', { ascending: false })
          .limit(1);

        if (!error && data && data.length > 0) {
          reports.push(data[0]);
        }
      }

      return reports;
    } catch (error) {
      console.error('Error fetching latest reports:', error);
      return [];
    }
  }

  /**
   * Download report file
   */
  static async downloadReport(reportId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('file_url')
        .eq('id', reportId)
        .single();

      if (error) throw error;
      return data?.file_url || null;
    } catch (error) {
      console.error('Error downloading report:', error);
      return null;
    }
  }

  /**
   * Log report access
   */
  private static async logReportAccess(reportId: string, userId: string): Promise<void> {
    try {
      await supabase.from('report_access_log').insert({
        report_id: reportId,
        user_id: userId,
        accessed_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error logging report access:', error);
    }
  }

  /**
   * Get current user ID
   */
  private static async getCurrentUserId(): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || '';
  }

  /**
   * Get report statistics for a student
   */
  static async getStudentReportStats(studentId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('type, created_at')
        .eq('student_id', studentId);

      if (error) throw error;

      const stats = {
        total: data?.length || 0,
        byType: {
          grade_report: 0,
          behavior_report: 0,
          attendance_report: 0,
          general_report: 0,
        },
        lastReport: null as Date | null,
      };

      if (data && data.length > 0) {
        data.forEach(report => {
          stats.byType[report.type]++;
        });

        stats.lastReport = new Date(
          Math.max(...data.map(r => new Date(r.created_at).getTime()))
        );
      }

      return stats;
    } catch (error) {
      console.error('Error fetching report stats:', error);
      return null;
    }
  }

  /**
   * Subscribe to new reports
   */
  static subscribeToReports(studentIds: string[], callback: (report: Report) => void) {
    return supabase
      .channel('reports')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'reports',
          filter: `student_id=in.(${studentIds.join(',')})`,
        },
        async (payload) => {
          // Fetch full report with relations
          const { data } = await supabase
            .from('reports')
            .select(`
              *,
              student:students(
                *,
                person:people(*)
              ),
              generator:users(
                *,
                person:people(*)
              )
            `)
            .eq('id', payload.new.id)
            .single();

          if (data) {
            callback(data);
          }
        }
      )
      .subscribe();
  }

  /**
   * Get report periods
   */
  static async getAvailablePeriods(studentId?: string): Promise<string[]> {
    try {
      let query = supabase
        .from('reports')
        .select('period')
        .not('period', 'is', null);

      if (studentId) {
        query = query.eq('student_id', studentId);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Get unique periods
      const periods = [...new Set(data?.map(r => r.period) || [])];
      return periods.sort().reverse();
    } catch (error) {
      console.error('Error fetching periods:', error);
      return [];
    }
  }
}