import { supabase, Message } from '../config/supabase';

export class MessagesService {
  /**
   * Get messages for current user
   */
  static async getMessages(
    userId: string,
    filter: 'all' | 'unread' | 'sent' = 'all'
  ): Promise<Message[]> {
    try {
      let messages: Message[] = [];

      if (filter === 'sent') {
        // Get sent messages
        const { data, error } = await supabase
          .from('messages')
          .select(`
            *,
            sender:users(
              *,
              person:people(*)
            )
          `)
          .eq('sender_id', userId)
          .order('sent_at', { ascending: false });

        if (error) throw error;
        messages = data || [];
      } else {
        // Get received messages
        const { data, error } = await supabase
          .from('message_recipients')
          .select(`
            *,
            message:messages(
              *,
              sender:users(
                *,
                person:people(*)
              )
            )
          `)
          .eq('recipient_id', userId)
          .eq('recipient_type', 'user')
          .order('message.sent_at', { ascending: false });

        if (error) throw error;

        messages = data?.map((mr: any) => ({
          ...mr.message,
          is_read: mr.is_read,
        })) || [];

        // Filter unread if needed
        if (filter === 'unread') {
          messages = messages.filter(m => !m.is_read);
        }
      }

      return messages;
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  /**
   * Get single message with replies
   */
  static async getMessageById(messageId: string): Promise<Message | null> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users(
            *,
            person:people(*)
          ),
          replies:messages!parent_message_id(
            *,
            sender:users(
              *,
              person:people(*)
            )
          )
        `)
        .eq('id', messageId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching message:', error);
      return null;
    }
  }

  /**
   * Send a new message
   */
  static async sendMessage(
    senderId: string,
    subject: string,
    content: string,
    recipients: Array<{ type: 'user' | 'role' | 'class'; id: string }>,
    priority: 'low' | 'normal' | 'high' = 'normal',
    type: 'announcement' | 'inquiry' | 'response' | 'notification' = 'announcement',
    parentMessageId?: string
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase.rpc('send_message', {
        p_sender_id: senderId,
        p_subject: subject,
        p_content: content,
        p_recipients: JSON.stringify(recipients),
        p_priority: priority,
        p_type: type,
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      return null;
    }
  }

  /**
   * Reply to a message
   */
  static async replyToMessage(
    senderId: string,
    parentMessageId: string,
    content: string
  ): Promise<string | null> {
    try {
      // Get parent message to find recipients
      const { data: parentMessage, error: parentError } = await supabase
        .from('messages')
        .select('sender_id, subject')
        .eq('id', parentMessageId)
        .single();

      if (parentError) throw parentError;

      // Create reply
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: senderId,
          subject: `Re: ${parentMessage.subject}`,
          content: content,
          parent_message_id: parentMessageId,
          type: 'response',
          priority: 'normal',
        })
        .select()
        .single();

      if (error) throw error;

      // Add recipient (original sender)
      const { error: recipientError } = await supabase
        .from('message_recipients')
        .insert({
          message_id: data.id,
          recipient_type: 'user',
          recipient_id: parentMessage.sender_id,
        });

      if (recipientError) throw recipientError;

      return data.id;
    } catch (error) {
      console.error('Error replying to message:', error);
      return null;
    }
  }

  /**
   * Mark message as read
   */
  static async markAsRead(messageId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('message_recipients')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('message_id', messageId)
        .eq('recipient_id', userId)
        .eq('recipient_type', 'user');

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error marking message as read:', error);
      return false;
    }
  }

  /**
   * Get conversation thread
   */
  static async getConversationThread(messageId: string): Promise<Message[]> {
    try {
      // Get the root message
      const { data: message, error: messageError } = await supabase
        .from('messages')
        .select('*, parent_message_id')
        .eq('id', messageId)
        .single();

      if (messageError) throw messageError;

      // Find the root message ID
      let rootId = message.parent_message_id || messageId;
      if (message.parent_message_id) {
        // Find the actual root
        const { data: parent } = await supabase
          .from('messages')
          .select('id, parent_message_id')
          .eq('id', message.parent_message_id)
          .single();

        if (parent && !parent.parent_message_id) {
          rootId = parent.id;
        }
      }

      // Get all messages in thread
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users(
            *,
            person:people(*)
          )
        `)
        .or(`id.eq.${rootId},parent_message_id.eq.${rootId}`)
        .order('sent_at', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching conversation thread:', error);
      return [];
    }
  }

  /**
   * Search messages
   */
  static async searchMessages(query: string, userId: string): Promise<Message[]> {
    try {
      // Search in sent messages
      const { data: sentMessages } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users(
            *,
            person:people(*)
          )
        `)
        .eq('sender_id', userId)
        .or(`subject.ilike.%${query}%,content.ilike.%${query}%`);

      // Search in received messages
      const { data: receivedData } = await supabase
        .from('message_recipients')
        .select(`
          message:messages(
            *,
            sender:users(
              *,
              person:people(*)
            )
          )
        `)
        .eq('recipient_id', userId)
        .eq('recipient_type', 'user');

      const receivedMessages = receivedData
        ?.map((mr: any) => mr.message)
        .filter((m: any) =>
          m.subject?.toLowerCase().includes(query.toLowerCase()) ||
          m.content?.toLowerCase().includes(query.toLowerCase())
        ) || [];

      // Combine and deduplicate
      const allMessages = [...(sentMessages || []), ...receivedMessages];
      const uniqueMessages = Array.from(
        new Map(allMessages.map(m => [m.id, m])).values()
      );

      return uniqueMessages.sort((a, b) =>
        new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime()
      );
    } catch (error) {
      console.error('Error searching messages:', error);
      return [];
    }
  }

  /**
   * Subscribe to new messages
   */
  static subscribeToMessages(userId: string, callback: (message: Message) => void) {
    return supabase
      .channel(`messages:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'message_recipients',
          filter: `recipient_id=eq.${userId}`,
        },
        async (payload) => {
          // Fetch the full message
          const { data } = await supabase
            .from('messages')
            .select(`
              *,
              sender:users(
                *,
                person:people(*)
              )
            `)
            .eq('id', payload.new.message_id)
            .single();

          if (data) {
            callback(data);
          }
        }
      )
      .subscribe();
  }

  /**
   * Get message templates
   */
  static getMessageTemplates(): Array<{ title: string; content: string }> {
    return [
      {
        title: 'Solicitud de reunión',
        content: 'Estimado/a [Nombre],\n\nMe gustaría solicitar una reunión para discutir [tema]. ¿Podría indicarme su disponibilidad?\n\nGracias,\n[Su nombre]',
      },
      {
        title: 'Justificación de ausencia',
        content: 'Estimado/a profesor/a,\n\nPor medio de la presente, justifico la ausencia de mi hijo/a [Nombre] el día [fecha] debido a [motivo].\n\nAtentamente,\n[Su nombre]',
      },
      {
        title: 'Consulta académica',
        content: 'Estimado/a [Nombre],\n\nMe gustaría realizar una consulta sobre [tema académico]. [Detalles de la consulta]\n\nQuedo a la espera de su respuesta.\n\nSaludos cordiales,\n[Su nombre]',
      },
      {
        title: 'Agradecimiento',
        content: 'Estimado/a [Nombre],\n\nQuiero agradecerle por [motivo del agradecimiento]. [Detalles adicionales]\n\nMuchas gracias,\n[Su nombre]',
      },
    ];
  }
}