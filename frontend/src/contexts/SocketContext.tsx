import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  subscribeToSubmission: (submissionId: string) => void;
  unsubscribeFromSubmission: (submissionId: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_WS_URL || 'http://localhost:5001', {
        transports: ['websocket'],
        autoConnect: true,
      });

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setIsConnected(true);
        
        // Join user's personal room for notifications
        newSocket.emit('join-user-room', user.id);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setIsConnected(false);
      });

      // Submission status updates
      newSocket.on('submission-update', (data) => {
        console.log('Submission update received:', data);
        
        if (data.status === 'completed') {
          if (data.verdict === 'accepted') {
            toast.success(`🎉 Problem solved! (${data.executionTime}ms)`);
          } else {
            toast.error(`❌ ${data.verdict.replace('_', ' ').toUpperCase()}`);
          }
        } else if (data.status === 'running') {
          toast.loading('Running your code...', { id: data.submissionId });
        }
      });

      // General notifications
      newSocket.on('notification', (data) => {
        console.log('Notification received:', data);
        toast(data.message, {
          icon: data.type === 'success' ? '✅' : 'ℹ️',
        });
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
        setSocket(null);
        setIsConnected(false);
      };
    } else {
      // Disconnect socket if user is not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, user]);

  const subscribeToSubmission = (submissionId: string) => {
    if (socket && isConnected) {
      socket.emit('subscribe-submission', submissionId);
      console.log(`Subscribed to submission: ${submissionId}`);
    }
  };

  const unsubscribeFromSubmission = (submissionId: string) => {
    if (socket && isConnected) {
      socket.emit('unsubscribe-submission', submissionId);
      console.log(`Unsubscribed from submission: ${submissionId}`);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    subscribeToSubmission,
    unsubscribeFromSubmission,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
