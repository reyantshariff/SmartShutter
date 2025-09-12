#include <stdio.h>   // for printf, scanf
#include <stdlib.h>  // for EXIT_SUCCESS
#include <stdbool.h>

typedef struct HoopsPlayer {
    int jersey;
    float ppg;
    struct HoopsPlayer* next;
} HoopsPlayer;

void printList(HoopsPlayer* player) {
    while (player != NULL) {
        printf("jersey number is %d, ppg is %f, ",player->jersey,player->ppg);
        if (player->jersey > player->ppg) {
            printf("yes\n");
        }
        else {
            printf("no\n");
        }
        player = player -> next;
    }
}

float sumArray(HoopsPlayer* list,int length) {
    float sum=0.0;
     for (int i=0;i<length;i++) {
        sum+=list[i].ppg;
    }
    return sum;
}
void freeList(HoopsPlayer* player) 
{
    while (player != NULL) {
        HoopsPlayer* temp = player;
        player = player->next;
        free(temp);
    }
}

bool compare(HoopsPlayer* p1, HoopsPlayer* p2) 
{
    if (p2 == NULL) 
    {
        return true;
    }
    if (p1 -> ppg > p2 -> ppg) {
        return true;
    }
    return false;
}

HoopsPlayer* insert(HoopsPlayer* head, HoopsPlayer* new_player) 
{
    //case 1: the player should go before head
    if (compare(new_player,head)) 
    {
        //new player should go before head
        new_player -> next = head;
        head=new_player;
        return new_player;
    }
    // general case: we should loop through list to check if new player goes before or after the element after before.
    while (1) 
    {
       HoopsPlayer* before = head;
       HoopsPlayer* afterBefore = before -> next;
       if (compare(new_player, afterBefore)) 
       {
            //this means the player goes PRIOR to afterBefore
            new_player -> next = afterBefore;
            before -> next = new_player;
            return head;
       }
       before = before -> next;
    }

    return head;
}

int main() {

    //HoopsPlayer players[10];
    //int index = 0;
    struct HoopsPlayer* head = NULL;
    while (1) {
        int jersey_num;
        float avg_ppg;

        printf("Player jersey: ");
        scanf("%d", &jersey_num);

        if (jersey_num == -1) {
            break;
        }

        printf("How many points on avg per game: ");
        scanf("%f",&avg_ppg);

        HoopsPlayer* new_player = (HoopsPlayer*) malloc(sizeof(HoopsPlayer));
        //we have the info about the player, but we want
        new_player -> jersey = jersey_num;
        (*new_player).ppg = avg_ppg;

        //index++;
        head = insert(head, new_player);
        // new_player -> next = head;
        // head = new_player;
    }
   printList(head);
   freeList(head);
    //Return exit code 0
    return EXIT_SUCCESS;
}