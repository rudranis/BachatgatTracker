import { Card, CardContent } from "@/components/ui/card";
import { Users, Building, GraduationCap } from "lucide-react";
import { Link } from "wouter";
import type { GroupWithMembers } from "@shared/schema";

interface GroupCardProps {
  group: GroupWithMembers;
}

export function GroupCard({ group }: GroupCardProps) {
  // Simple icon selection based on group name keywords
  const getGroupIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('family') || lowerName.includes('home')) {
      return Users;
    } else if (lowerName.includes('office') || lowerName.includes('work') || lowerName.includes('team')) {
      return Building;
    } else if (lowerName.includes('college') || lowerName.includes('school') || lowerName.includes('friends')) {
      return GraduationCap;
    }
    return Users;
  };

  const IconComponent = getGroupIcon(group.name);
  
  return (
    <Link href={`/groups/${group.id}`}>
      <Card className="hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`group-card-${group.id}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-primary text-primary-foreground w-12 h-12 rounded-lg flex items-center justify-center">
                <IconComponent className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-medium text-foreground" data-testid={`text-group-name-${group.id}`}>
                  {group.name}
                </h4>
                <p className="text-sm text-muted-foreground" data-testid={`text-member-count-${group.id}`}>
                  {group.memberCount} members
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground" data-testid={`text-user-contribution-${group.id}`}>
                ₹{parseFloat(group.userContribution).toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Your contribution</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
