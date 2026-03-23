import React from 'react';
import type { DropResult } from '@hello-pangea/dnd';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { Calendar, Edit2, FolderOpen } from 'lucide-react';
import { useStore } from '../store';
import type { JobOffer, JobStatus } from '../types';
import { JOB_STATUS_LABELS } from '../labels';

const COLUMNS: JobStatus[] = ['New', 'To Review', 'Accepted', 'Rejected', 'Archived'];

export const KanbanBoard: React.FC<{
  filteredOffers: JobOffer[];
  onSelectOffer: (id: string) => void;
  onEditOffer?: (event: React.MouseEvent, offer: JobOffer) => void;
}> = ({ filteredOffers, onSelectOffer, onEditOffer }) => {
  const { getApplicationByOfferId, reorderOffersWithinStatus, updateOfferStatus } = useStore();

  const onDragEnd = (result: DropResult) => {
    const { destination, draggableId, source } = result;

    if (!destination) {
      return;
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    if (destination.droppableId === source.droppableId) {
      const sameColumnIds = filteredOffers
        .filter((offer) => offer.status === (source.droppableId as JobStatus))
        .map((offer) => offer.id);
      const reorderedIds = Array.from(sameColumnIds);
      const [movedId] = reorderedIds.splice(source.index, 1);

      if (!movedId) {
        return;
      }

      reorderedIds.splice(destination.index, 0, movedId);
      reorderOffersWithinStatus(source.droppableId as JobStatus, reorderedIds);
      return;
    }

    updateOfferStatus(draggableId, destination.droppableId as JobStatus);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="custom-scrollbar flex min-h-[600px] gap-6 overflow-x-auto pb-4">
        {COLUMNS.map((columnId) => {
          const columnOffers = filteredOffers.filter((offer) => offer.status === columnId);

          return (
            <div key={columnId} className="flex w-80 shrink-0 flex-col rounded-2xl border border-outline-variant/20 bg-surface-container-lowest/50">
              <div className="flex items-center justify-between rounded-t-2xl border-b border-outline-variant/10 bg-surface-container-low/30 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
                  {JOB_STATUS_LABELS[columnId]}
                  <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-[0.625rem] font-bold text-secondary">
                    {columnOffers.length}
                  </span>
                </h3>
              </div>

              <Droppable droppableId={columnId}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 space-y-3 p-3 transition-colors ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
                  >
                    {columnOffers.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-outline-variant/20 px-4 py-6 text-center text-sm text-outline">
                        Aucune offre dans cette colonne.
                      </div>
                    ) : null}

                    {columnOffers.map((offer, index) => {
                      const linkedApplication = getApplicationByOfferId(offer.id);

                      return (
                        <React.Fragment key={offer.id}>
                          <Draggable draggableId={offer.id} index={index}>
                            {(draggableProvided, draggableSnapshot) => (
                              <div
                                ref={draggableProvided.innerRef}
                                {...draggableProvided.draggableProps}
                                {...draggableProvided.dragHandleProps}
                                onClick={() => onSelectOffer(offer.id)}
                                className={`group cursor-grab rounded-xl border bg-surface-container-lowest p-4 transition-all active:cursor-grabbing ${
                                  draggableSnapshot.isDragging
                                    ? 'z-50 rotate-2 scale-105 border-primary shadow-lg shadow-primary/10'
                                    : 'border-outline-variant/20 hover:border-primary/30 hover:shadow-sm'
                                }`}
                              >
                                <div className="mb-3 flex items-start justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="flex h-6 w-6 items-center justify-center rounded bg-surface-container-high text-[0.625rem] font-bold text-secondary">
                                      {offer.company[0]}
                                    </div>
                                    <span className="max-w-[120px] truncate text-xs font-bold text-secondary">{offer.company}</span>
                                  </div>
                                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                    <button
                                      className="rounded-md p-1 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        onSelectOffer(offer.id);
                                      }}
                                      title="Ouvrir la fiche"
                                      aria-label="Ouvrir la fiche de l'offre"
                                    >
                                      <FolderOpen className="h-3.5 w-3.5" />
                                    </button>
                                    {onEditOffer ? (
                                      <button
                                        className="rounded-md p-1 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                                        onClick={(event) => onEditOffer(event, offer)}
                                        title="Modifier"
                                        aria-label="Modifier l'offre"
                                      >
                                        <Edit2 className="h-3.5 w-3.5" />
                                      </button>
                                    ) : null}
                                  </div>
                                </div>

                                <h4 className="mb-1 font-headline text-sm font-bold leading-tight text-on-surface">{offer.title}</h4>
                                <p className="mb-3 text-[0.6875rem] text-secondary">{offer.location}</p>

                                <div className="border-t border-outline-variant/10 pt-3">
                                  <div className="flex items-center justify-between">
                                    <span className="rounded bg-secondary-container px-2 py-0.5 text-[0.625rem] font-medium text-on-secondary-container">
                                      {offer.source}
                                    </span>
                                    <div className="flex items-center gap-1 text-[0.625rem] font-medium text-outline">
                                      <Calendar className="h-3 w-3" />
                                      {offer.updatedAt}
                                    </div>
                                  </div>
                                  <p className="mt-2 text-[0.6875rem] text-outline">
                                    {linkedApplication ? `Candidature ${linkedApplication.dossierId}` : 'Sans candidature'}
                                  </p>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        </React.Fragment>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};
